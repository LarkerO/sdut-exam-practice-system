import { parentPort, workerData } from 'node:worker_threads';
import { ExportDocumentRenderer } from './export-document.renderer';
import type { ExportDocumentJob } from './export.types';

async function render() {
  const buffer = await new ExportDocumentRenderer().render(
    workerData as ExportDocumentJob,
  );
  const bytes = Uint8Array.from(buffer);
  parentPort.postMessage(bytes, [bytes.buffer]);
}
void render();
