import { readFileSync } from 'node:fs';
import { Worker } from './worker';

function secret(name: string) {
  const path = process.env[name + '_FILE'];
  const value = path ? readFileSync(path, 'utf8').trim() : process.env[name];
  if (!value || value.length < 32) throw new Error('Invalid secret');
  return value;
}
async function main() {
  const backend = new URL(process.env.OJ_BACKEND_URL || '');
  const workerId = process.env.OJ_WORKER_ID || 'mysql-01';
  if (
    !['http:', 'https:'].includes(backend.protocol) ||
    backend.username ||
    backend.password ||
    !/^[a-z0-9_.-]{1,64}$/i.test(workerId)
  )
    throw new Error('Invalid settings');
  const worker = new Worker({
    backend,
    workerId,
    token: secret('OJ_WORKER_TOKEN'),
    mysql: {
      publicKey: process.env.OJ_MYSQL_PUBLIC_KEY_FILE
        ? readFileSync(process.env.OJ_MYSQL_PUBLIC_KEY_FILE)
        : undefined,
      socketPath: process.env.OJ_MYSQL_SOCKET || '/run/mysqld/mysqld.sock',
      password: secret('OJ_MYSQL_PASSWORD'),
    },
  });
  const shutdown = new AbortController();
  for (const s of ['SIGINT', 'SIGTERM'])
    process.once(s, () => shutdown.abort());
  await worker.run(shutdown.signal);
}
void main().catch(() => {
  console.error('判题节点启动失败，请检查连接地址和密钥配置。');
  process.exitCode = 1;
});
