import type { CaseResult, ProblemConfig, Verdict } from '@sdut/oj-contracts';
import type { JudgeTask } from '@sdut/oj-contracts/worker';
import { matchesStandardIo } from '../checkers/standard-io';
import {
  runInPythonSandbox,
  type PythonRunOptions,
  type PythonRunResult,
  type PythonSandboxConfig,
} from '../sandbox/python-sandbox';
import { runGoJudge, type GoJudgeConfig } from '../sandbox/go-judge';

export interface PythonEngine {
  name: PythonSandboxConfig['mode'] | 'go-judge';
  run(options: PythonRunOptions): Promise<PythonRunResult>;
}

export function pythonEngine(
  config: PythonSandboxConfig,
  go?: GoJudgeConfig,
): PythonEngine {
  if (go)
    return { name: 'go-judge', run: (options) => runGoJudge(go, options) };
  return {
    name: config.mode,
    async run(options) {
      const result = await runInPythonSandbox(config, options);
      if (
        config.mode === 'bwrap' &&
        result.exitCode !== 0 &&
        !result.timedOut &&
        !result.outputExceeded &&
        !result.memoryExceeded &&
        !result.sandboxStarted &&
        result.stderr.trimStart().startsWith('bwrap:')
      )
        throw new SandboxFailure(result.stderr);
      return result;
    },
  };
}

export type PythonConfig = Extract<ProblemConfig, { language: 'python' }>;

const MAX_OUTPUT_BYTES = 1_048_576; // 1 MiB
const MAX_PROCESSES = 16;
const MAX_PREVIEW_BYTES = 8_192;
const MAX_MESSAGE_CHARS = 360;

export class SandboxFailure extends Error {
  constructor(stderr: string) {
    // Never forward raw stderr, which may contain student output.
    super(
      /resource temporarily unavailable|cannot fork/i.test(stderr)
        ? 'process-limit'
        : /no space left/i.test(stderr)
          ? 'no-space'
          : /cannot allocate memory/i.test(stderr)
            ? 'memory'
            : /permission denied|operation not permitted/i.test(stderr)
              ? 'permission'
              : 'sandbox-start',
    );
  }
}

export async function checkPythonSandbox(
  sandbox: PythonEngine,
  signal: AbortSignal,
) {
  const result = await sandbox.run({
    sourceCode: 'print(input())',
    stdin: 'ready\n',
    cpuSeconds: 1,
    wallMs: 3000,
    memoryMb: 128,
    maxOutputBytes: MAX_OUTPUT_BYTES,
    maxProcesses: MAX_PROCESSES,
    signal,
  });
  if (result.timedOut) throw new Error('Probe timeout');
  if (result.exitCode !== 0 || result.stdout.trim() !== 'ready')
    throw new SandboxFailure(result.stderr);
}

function truncateUtf8(value: string, maxBytes: number): [string, boolean] {
  if (Buffer.byteLength(value) <= maxBytes) return [value, false];
  let end = Math.min(value.length, maxBytes);
  while (end > 0 && Buffer.byteLength(value.slice(0, end)) > maxBytes) {
    end -= Math.max(
      1,
      Math.floor((Buffer.byteLength(value.slice(0, end)) - maxBytes) / 2),
    );
  }
  return [value.slice(0, end), true];
}

function sanitizePythonStderr(stderr: string): string {
  const normalized = stderr
    .replace(/\r\n/g, '\n')
    .replace(/File "[^"]*main\.py"/g, 'File "main.py"')
    .replace(/File "<string>"[^\n]*\n(?:\s+[^\n]*\n)?/g, '')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    .trim();
  if (!normalized) return '程序运行出错。';
  return normalized.length > MAX_MESSAGE_CHARS
    ? normalized.slice(0, MAX_MESSAGE_CHARS) + '…'
    : normalized;
}

function isSyntaxFailure(stderr: string): boolean {
  return /\b(?:SyntaxError|IndentationError|TabError)\b/.test(stderr);
}

export async function judgePython(
  sandbox: PythonEngine,
  task: JudgeTask,
  signal: AbortSignal,
): Promise<CaseResult[]> {
  const config = task.config;
  if (config.language !== 'python') throw new Error('Wrong language');
  const includeFeedback = task.mode === 'run';

  if (
    !task.sourceCode.trim() ||
    task.sourceCode.includes('\0') ||
    Buffer.byteLength(task.sourceCode) > config.codeBytes
  ) {
    return task.cases.map(({ index }) => ({
      index,
      verdict: 'CE',
      timeMs: 0,
      ...(includeFeedback
        ? { message: '代码为空、包含非法空字符或超过长度限制。' }
        : {}),
    }));
  }

  const cpuSeconds = Math.max(1, Math.ceil(config.timeMs / 1000));
  const wallMs = Math.max(3000, config.timeMs * 3);
  const memoryMb = Math.max(64, config.memoryMb || 128);
  const results: CaseResult[] = [];

  for (const { index, input, expected } of task.cases) {
    signal.throwIfAborted();
    if (typeof expected !== 'string') {
      throw new Error('Invalid Python expected output');
    }
    const run = await sandbox.run({
      sourceCode: task.sourceCode,
      stdin: input,
      cpuSeconds,
      wallMs,
      memoryMb,
      maxOutputBytes: MAX_OUTPUT_BYTES,
      maxProcesses: MAX_PROCESSES,
      signal,
    });

    let verdict: Verdict;
    let message: string | undefined;
    if (run.outputExceeded) {
      verdict = 'OLE';
      message = '输出结果超过 1 MiB 上限，已中止执行。';
    } else if (run.timedOut) {
      verdict = 'TLE';
      message = `运行超时（CPU ${cpuSeconds} s / 实际 ${Math.round(wallMs / 1000)} s）。`;
    } else if (run.memoryExceeded) {
      verdict = 'MLE';
      message = `内存使用超过上限（${memoryMb} MiB）。`;
    } else if (run.exitCode !== 0) {
      verdict = isSyntaxFailure(run.stderr) ? 'CE' : 'RE';
      message = sanitizePythonStderr(run.stderr);
    } else if (matchesStandardIo(expected, run.stdout)) {
      verdict = 'AC';
    } else {
      verdict = 'WA';
    }

    const item: CaseResult = {
      index,
      verdict,
      timeMs: run.timeMs,
      ...(run.memoryKb !== undefined ? { memoryKb: run.memoryKb } : {}),
    };
    if (includeFeedback) {
      if (verdict === 'AC' || verdict === 'WA') {
        const [preview, truncated] = truncateUtf8(
          run.stdout.replace(/\r\n/g, '\n').replaceAll('\0', '\uFFFD'),
          MAX_PREVIEW_BYTES,
        );
        item.actual = preview;
        if (truncated) item.truncated = true;
      } else if (message) {
        item.message = message;
      }
    }
    results.push(item);

    // If syntax is invalid, remaining cases will fail identically.
    if (verdict === 'CE') {
      for (const rest of task.cases.slice(results.length)) {
        results.push({
          index: rest.index,
          verdict: 'CE',
          timeMs: 0,
          ...(includeFeedback && message ? { message } : {}),
        });
      }
      break;
    }
  }

  return results;
}
