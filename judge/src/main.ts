import { readFileSync } from 'node:fs';
import type { Language } from '@sdut/oj-contracts';
import { Worker, type Settings } from './worker';
import type {
  PythonSandboxMode,
  PythonSandboxConfig,
} from './sandbox/python-sandbox';
import { pythonEngine } from './runners/python';
import { PythonPool } from './runners/python-pool';

function secret(name: string) {
  const path = process.env[name + '_FILE'];
  const value = path ? readFileSync(path, 'utf8').trim() : process.env[name];
  if (!value || value.length < 32) throw new Error('Invalid secret');
  return value;
}

function parseLanguage(): Language {
  const raw = (process.env.OJ_WORKER_LANGUAGE || 'mysql').trim().toLowerCase();
  if (raw !== 'mysql' && raw !== 'python') throw new Error('Invalid language');
  return raw;
}

function parsePythonSandbox(): PythonSandboxMode {
  const raw = (process.env.OJ_PYTHON_SANDBOX || 'bwrap').trim().toLowerCase();
  if (raw !== 'bwrap' && raw !== 'docker' && raw !== 'local-unsafe') {
    throw new Error('Invalid Python sandbox mode');
  }
  return raw;
}

async function main() {
  const language = parseLanguage();
  const backend = new URL(process.env.OJ_BACKEND_URL || '');
  const workerId =
    process.env.OJ_WORKER_ID ||
    (language === 'python' ? 'python-01' : 'mysql-01');
  if (
    !['http:', 'https:'].includes(backend.protocol) ||
    backend.username ||
    backend.password ||
    !/^[a-z0-9_.-]{1,64}$/i.test(workerId)
  )
    throw new Error('Invalid settings');

  const shutdown = new AbortController();
  const settings: Settings = {
    backend,
    workerId,
    language,
    token: secret('OJ_WORKER_TOKEN'),
  };
  if (language === 'mysql') {
    settings.mysql = {
      publicKey: process.env.OJ_MYSQL_PUBLIC_KEY_FILE
        ? readFileSync(process.env.OJ_MYSQL_PUBLIC_KEY_FILE)
        : undefined,
      socketPath: process.env.OJ_MYSQL_SOCKET || '/run/mysqld/mysqld.sock',
      password: secret('OJ_MYSQL_PASSWORD'),
    };
  } else {
    const engine = process.env.OJ_PYTHON_ENGINE || 'sandbox';
    if (!['sandbox', 'go-judge'].includes(engine))
      throw new Error('Invalid engine');
    const go =
      engine === 'go-judge'
        ? {
            url: new URL(process.env.OJ_GO_JUDGE_URL || 'http://go-judge:5050'),
            token: secret('OJ_GO_JUDGE_TOKEN'),
            pythonBin: '/usr/bin/python3',
          }
        : undefined;
    if (
      backend.protocol !== 'https:' &&
      !['localhost', '127.0.0.1', '[::1]'].includes(backend.hostname)
    )
      throw new Error('HTTPS required');
    if (
      go &&
      go.url.protocol !== 'https:' &&
      !(
        go.url.protocol === 'http:' &&
        ['go-judge', 'localhost', '127.0.0.1', '[::1]'].includes(
          go.url.hostname,
        )
      )
    )
      throw new Error('Invalid engine URL');
    const sandbox: PythonSandboxConfig = {
      mode: parsePythonSandbox(),
      pythonBin: process.env.OJ_PYTHON_BIN || 'python3',
      workRoot: process.env.OJ_PYTHON_WORKDIR || undefined,
      bwrapBin: process.env.OJ_BWRAP_BIN || 'bwrap',
      dockerImage: process.env.OJ_PYTHON_DOCKER_IMAGE || 'python:3.11-slim',
      dockerRuntime: process.env.OJ_PYTHON_DOCKER_RUNTIME || undefined,
    };
    if (go && go.token === settings.token)
      throw new Error('Separate tokens required');
    const concurrency = Number(process.env.OJ_PYTHON_CONCURRENCY || 1);
    if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8)
      throw new Error('Invalid concurrency');
    settings.concurrency = go ? concurrency : 1;
    settings.python = new PythonPool(
      pythonEngine(sandbox, go),
      go ? pythonEngine(sandbox) : undefined,
      shutdown.signal,
    );
  }

  const worker = new Worker(settings);
  void worker.monitor(shutdown.signal);
  for (const s of ['SIGINT', 'SIGTERM'])
    process.once(s, () => shutdown.abort());
  await Promise.all(
    Array.from({ length: settings.concurrency ?? 1 }, () =>
      worker.run(shutdown.signal),
    ),
  );
}
void main().catch((error: unknown) => {
  const known =
    error instanceof Error &&
    /^(Invalid secret|Invalid language|Invalid Python sandbox mode|Invalid settings|Invalid engine|HTTPS required|Invalid engine URL|Separate tokens required|Invalid concurrency|Invalid fallback)$/.test(
      error.message,
    )
      ? ` (${error.message})`
      : '';
  console.error(`判题节点启动失败，请检查连接地址和密钥配置。${known}`);
  process.exitCode = 1;
});
