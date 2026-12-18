import type { PythonRunOptions, PythonRunResult } from './python-sandbox';

export interface GoJudgeConfig {
  url: URL;
  token: string;
  pythonBin: string;
}

// Reserved for compiled runners. No compiler or public language is registered.
export interface CompiledRunner {
  compile(
    language: 'c' | 'cpp',
    source: string,
    signal: AbortSignal,
  ): Promise<
    | { verdict: 'CE'; message: string }
    | { fileId: string; dispose(): Promise<void> }
  >;
  run(
    fileId: string,
    options: Omit<PythonRunOptions, 'sourceCode'>,
  ): Promise<PythonRunResult>;
}

interface RunResponse {
  status: string;
  exitStatus: number;
  time: number;
  memory: number;
  files?: { stdout?: string; stderr?: string };
}

export class EngineError extends Error {
  constructor(
    readonly reason:
      | 'http'
      | 'internal'
      | 'protocol'
      | 'timeout'
      | 'connection',
    readonly uncertain = false,
  ) {
    super(reason);
  }
}

export async function runGoJudge(
  config: GoJudgeConfig,
  options: PythonRunOptions,
): Promise<PythonRunResult> {
  const cmd = {
    args: [config.pythonBin, '-I', '-X', 'utf8', '-u', '-B', 'main.py'],
    env: ['PATH=/usr/bin:/bin', 'LANG=C.UTF-8', 'HOME=/tmp'],
    files: [
      { content: options.stdin },
      { name: 'stdout', max: options.maxOutputBytes, pipe: true },
      { name: 'stderr', max: options.maxOutputBytes, pipe: true },
    ],
    copyIn: { 'main.py': { content: options.sourceCode } },
    cpuLimit: options.cpuSeconds * 1e9,
    clockLimit: options.wallMs * 1e6,
    memoryLimit: options.memoryMb * 1024 * 1024,
    procLimit: options.maxProcesses,
  };
  const timeout = AbortSignal.timeout(options.wallMs + 5000);
  let result: RunResponse;
  try {
    const response = await fetch(new URL('/run', config.url), {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + config.token,
      },
      body: JSON.stringify({ cmd: [cmd] }),
      signal: AbortSignal.any([options.signal, timeout]),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new EngineError('http', response.status >= 500);
    }
    const data: unknown = await response.json();
    if (!Array.isArray(data) || data.length !== 1)
      throw new EngineError('protocol');
    result = data[0];
  } catch (error) {
    options.signal.throwIfAborted();
    if (error instanceof EngineError) throw error;
    if (error instanceof SyntaxError) throw new EngineError('protocol');
    if (timeout.aborted) throw new EngineError('timeout', true);
    const code = (error as { cause?: NodeJS.ErrnoException }).cause?.code;
    throw new EngineError(
      'connection',
      !['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN'].includes(code ?? ''),
    );
  }
  if (!result || typeof result.status !== 'string')
    throw new EngineError('protocol');
  const { status, files, time, memory, exitStatus } = result;
  if (status === 'Internal Error' || status === 'File Error')
    throw new EngineError('internal');
  const stdout = files?.stdout ?? '';
  const stderr = files?.stderr ?? '';
  if (
    ![
      'Accepted',
      'Nonzero Exit Status',
      'Signalled',
      'Dangerous Syscall',
      'Time Limit Exceeded',
      'Memory Limit Exceeded',
      'Output Limit Exceeded',
    ].includes(status) ||
    !Number.isSafeInteger(time) ||
    time < 0 ||
    !Number.isSafeInteger(memory) ||
    memory < 0 ||
    !Number.isSafeInteger(exitStatus) ||
    typeof stdout !== 'string' ||
    typeof stderr !== 'string' ||
    (status === 'Accepted' &&
      (exitStatus !== 0 || typeof files?.stdout !== 'string'))
  )
    throw new EngineError('protocol');
  return {
    exitCode: status === 'Accepted' ? 0 : exitStatus || 1,
    exitSignal: null,
    timeMs: Math.ceil(time / 1e6),
    memoryKb: Math.ceil(memory / 1024),
    stdout,
    stderr,
    timedOut: status === 'Time Limit Exceeded',
    memoryExceeded: status === 'Memory Limit Exceeded',
    outputExceeded:
      status === 'Output Limit Exceeded' ||
      Buffer.byteLength(stdout) + Buffer.byteLength(stderr) >
        options.maxOutputBytes,
  };
}
