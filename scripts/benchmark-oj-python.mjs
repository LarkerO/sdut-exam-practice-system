// Local benchmark only. Replays existing reference solutions without creating submissions.
import { readFileSync } from 'node:fs';
import { ojPythonBank } from '../backend/dist/database/seeds/oj-python-bank.js';
import {
  pythonEngine,
  checkPythonSandbox,
  judgePython,
} from '../judge/dist/runners/python.js';

const concurrency = Number(process.env.OJ_PYTHON_CONCURRENCY ?? 2);
const rounds = Number(process.argv[2] ?? 1);
if (
  !Number.isInteger(concurrency) ||
  concurrency < 1 ||
  concurrency > 8 ||
  !Number.isInteger(rounds) ||
  rounds < 1 ||
  rounds > 20
)
  throw new Error('并发范围 1–8，轮数范围 1–20');
const url = new URL(process.env.OJ_GO_JUDGE_URL || 'http://127.0.0.1:5050');
if (!['127.0.0.1', 'localhost', '[::1]', 'go-judge'].includes(url.hostname))
  throw new Error('仅允许访问本机或内部 go-judge 服务');
const token = process.env.OJ_GO_JUDGE_TOKEN;
if (!token || token.length < 32)
  throw new Error('请配置独立的 OJ_GO_JUDGE_TOKEN');
const pythonBin = process.env.OJ_PYTHON_BIN || '/usr/bin/python3';
const engine = pythonEngine(
  { mode: 'bwrap', pythonBin },
  { url, token, pythonBin },
);
const tasks = ojPythonBank.map(({ pid, config, cases }) => {
  const id = pid.split(':').pop();
  const file = new URL(
    '../reference/pta-v2611-oj/python/' + id + '/solution.py',
    import.meta.url,
  );
  return {
    config,
    cases,
    mode: 'submit',
    sourceCode: readFileSync(file, 'utf8'),
  };
});
const abort = new AbortController();
const signal = AbortSignal.any([abort.signal, AbortSignal.timeout(600_000)]);
await checkPythonSandbox(engine, signal);
const times = [];
let cursor = 0,
  passed = 0,
  executed = 0,
  errors = 0;
async function consume() {
  while (cursor < tasks.length * rounds) {
    signal.throwIfAborted();
    const task = tasks[cursor++ % tasks.length];
    const start = performance.now();
    try {
      const results = await judgePython(engine, task, signal);
      executed += results.length;
      passed += results.filter((r) => r.verdict === 'AC').length;
      times.push(Math.round(performance.now() - start));
    } catch {
      if (abort.signal.aborted) return;
      if (++errors >= concurrency * 3) {
        abort.abort();
        throw new Error('引擎累计异常达到上限，停止压测');
      }
    }
  }
}
const start = performance.now();
await Promise.all(Array.from({ length: concurrency }, consume));
times.sort((a, b) => a - b);
console.log({
  concurrency,
  rounds,
  submissions: times.length,
  executed,
  passed,
  errors,
  elapsedMs: Math.round(performance.now() - start),
  p95Ms: times.length ? times[Math.ceil(times.length * 0.95) - 1] : null,
});
if (passed !== executed || errors) process.exitCode = 1;
