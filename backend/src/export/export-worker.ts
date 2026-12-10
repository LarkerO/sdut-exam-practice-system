import {
  RequestTimeoutException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Worker } from 'node:worker_threads';
import { join } from 'node:path';
import type { ExportDocumentJob } from './export.types';

let running = 0;
export async function generateExportDocument(
  job: ExportDocumentJob,
  signal: AbortSignal,
): Promise<Buffer> {
  if (signal.aborted) throw new Error('导出已取消');
  if (running >= 2)
    throw new ServiceUnavailableException('导出任务较多，请稍后重试');
  running++;
  try {
    return await new Promise<Buffer>((resolve, reject) => {
      const worker = new Worker(join(__dirname, 'export.worker.js'), {
        workerData: job,
      });
      let settled = false;
      const finish = (error?: Error, buffer?: Buffer) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        signal.removeEventListener('abort', abort);
        void worker.terminate();
        if (error) reject(error);
        else resolve(buffer);
      };
      const abort = () => finish(new Error('导出已取消'));
      const timeout = setTimeout(
        () =>
          finish(new RequestTimeoutException('导出耗时过长，请减少题量后重试')),
        240000,
      );
      worker.once('message', (bytes: Uint8Array) =>
        finish(undefined, Buffer.from(bytes)),
      );
      worker.once('error', (error) => finish(error));
      worker.once('exit', () => {
        if (!settled) finish(new Error('文档生成未完成'));
      });
      signal.addEventListener('abort', abort, { once: true });
      if (signal.aborted) abort();
    });
  } finally {
    running--;
  }
}
