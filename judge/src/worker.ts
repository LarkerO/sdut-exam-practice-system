import { setTimeout as sleep } from 'node:timers/promises';
import type {
  JudgeTask,
  Lease,
  Claim,
  Completion,
} from '@sdut/oj-contracts/worker';
import { judge, type Server } from './mysql';

export interface Settings {
  backend: URL;
  token: string;
  workerId: string;
  mysql: Server;
}

export class Worker {
  constructor(private settings: Settings) {}
  private async post<T>(
    path: string,
    payload: Claim | Lease | Completion,
    signal: AbortSignal,
  ) {
    const r = await fetch(
      new URL('/internal/oj/' + path, this.settings.backend),
      {
        method: 'POST',
        redirect: 'error',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + this.settings.token,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.any([
          signal,
          AbortSignal.timeout(path === 'claim' ? 22000 : 6000),
        ]),
      },
    );
    if (!r.ok) {
      await r.body?.cancel();
      throw new Error('Judge API ' + r.status);
    }
    const body = (await r.json()) as { status: string; data: T };
    if (body.status !== 'success') throw new Error('Invalid judge response');
    return body.data;
  }

  async once(signal: AbortSignal, waitSeconds = 15) {
    const task = await this.post<JudgeTask | null>(
      'claim',
      { workerId: this.settings.workerId, language: 'mysql', waitSeconds },
      signal,
    );
    if (!task) return false;
    const { workerId, submissionId, leaseToken } = task;
    const lease = { workerId, submissionId, leaseToken };
    const lost = new AbortController();
    const running = AbortSignal.any([lost.signal, signal]);
    const heartbeat = setInterval(() => {
      void this.post('heartbeat', lease, running).catch(() => lost.abort());
    }, 10000);
    try {
      const results = await judge(this.settings.mysql, task, running);
      running.throwIfAborted();
      await this.post('complete', { ...lease, results }, running);
      return true;
    } catch (error) {
      // An already completed or superseded lease is rejected by the backend.
      if (!lost.signal.aborted)
        await this.post('fail', lease, AbortSignal.timeout(6000)).catch(
          () => {},
        );
      throw error;
    } finally {
      clearInterval(heartbeat);
      lost.abort();
    }
  }
  async run(signal: AbortSignal) {
    let delay = 1000;
    while (!signal.aborted) {
      try {
        await this.once(signal);
        delay = 1000;
      } catch {
        if (signal.aborted) break;
        console.error('判题节点暂时不可用，将重试。');
        await sleep(delay, undefined, { signal }).catch(() => {});
        delay = Math.min(30000, 2 * delay);
      }
    }
  }
}
