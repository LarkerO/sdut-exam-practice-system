import { setTimeout as sleep } from 'node:timers/promises';
import type { Language } from '@sdut/oj-contracts';
import type {
  JudgeTask,
  Lease,
  Claim,
  Completion,
  EngineReport,
} from '@sdut/oj-contracts/worker';
import { judge, type Server } from './mysql';
import { SandboxFailure } from './runners/python';
import type { PythonPool } from './runners/python-pool';
import { EngineError } from './sandbox/go-judge';

export interface Settings {
  backend: URL;
  token: string;
  workerId: string;
  language?: Language;
  mysql?: Server;
  python?: PythonPool;
  concurrency?: number;
}

export class Worker {
  constructor(private settings: Settings) {}
  private report(stage: string, error: unknown, submissionId?: string) {
    const code = (error as NodeJS.ErrnoException | null)?.code;
    let reason = 'unknown';
    if (error instanceof SandboxFailure || error instanceof EngineError)
      reason = error.message;
    else if (
      error instanceof Error &&
      /^(Judge API \d{3}|Invalid judge response|Probe timeout|Python unavailable)$/.test(
        error.message,
      )
    )
      reason = error.message;
    else if (typeof code === 'string' && /^E[A-Z0-9_]{1,30}$/.test(code))
      reason = code;
    else if (error instanceof DOMException && error.name === 'TimeoutError')
      reason = 'timeout';
    else if (error instanceof TypeError) reason = 'type-or-network';
    console.error(
      JSON.stringify({
        worker: this.settings.workerId,
        stage,
        submissionId,
        reason,
      }),
    );
  }
  private async post<T>(
    path: string,
    payload: Claim | Lease | Completion | EngineReport,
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
    const language: Language = this.settings.language ?? 'mysql';
    if (language === 'python') {
      try {
        await this.requirePython().prepare(signal);
      } catch (error) {
        if (!signal.aborted) this.report('probe', error);
        throw error;
      }
    }
    const task = await this.post<JudgeTask | null>(
      'claim',
      { workerId: this.settings.workerId, language, waitSeconds },
      signal,
    ).catch((error) => {
      if (!signal.aborted) {
        this.settings.python?.issue('claim');
        this.report('claim', error);
      }
      throw error;
    });
    if (!task) return false;
    const { workerId, submissionId, leaseToken } = task;
    const lease = { workerId, submissionId, leaseToken };
    const lost = new AbortController();
    const running = AbortSignal.any([lost.signal, signal]);
    let missed = false;
    const heartbeat = setInterval(() => {
      void this.post('heartbeat', lease, running)
        .then(() => {
          missed = false;
        })
        .catch((error) => {
          if (!running.aborted) {
            this.settings.python?.issue('heartbeat');
            this.report('heartbeat', error, submissionId);
          }
          // The second 10s heartbeat still fits a 30s lease, including the 6s HTTP deadline.
          if (
            language === 'python' &&
            !missed &&
            (error instanceof TypeError ||
              error?.name === 'TimeoutError' ||
              /^Judge API 5\d\d$/.test(error?.message))
          ) {
            missed = true;
            return;
          }
          lost.abort();
        });
    }, 10000);
    let stage = 'execute';
    try {
      const results =
        task.config.language === 'python'
          ? await this.requirePython().judge(task, running)
          : await judge(this.requireMysql(), task, running);
      running.throwIfAborted();
      stage = 'complete';
      await this.post('complete', { ...lease, results }, running);
      return true;
    } catch (error) {
      if (!running.aborted) {
        if (stage === 'complete') this.settings.python?.issue('complete');
        this.report(stage, error, submissionId);
      }
      // Let the lease expire if the remote execution could still be running.
      if (error instanceof EngineError && error.uncertain) throw error;
      // An already completed or superseded lease is rejected by the backend.
      if (!lost.signal.aborted)
        await this.post('fail', lease, AbortSignal.timeout(6000)).catch(
          (failure) => {
            this.settings.python?.issue('fail');
            this.report('fail', failure, submissionId);
          },
        );
      throw error;
    } finally {
      clearInterval(heartbeat);
      lost.abort();
    }
  }
  private requireMysql(): Server {
    if (!this.settings.mysql) throw new Error('MySQL runner not configured');
    return this.settings.mysql;
  }
  private requirePython(): PythonPool {
    if (!this.settings.python) throw new Error('Python runner not configured');
    return this.settings.python;
  }
  async monitor(signal: AbortSignal) {
    const { python, workerId, concurrency } = this.settings;
    if (!python) return;
    let wake: (() => void) | undefined;
    let dirty = false;
    const off = python.onStateChange(() => {
      dirty = true;
      wake?.();
    });
    try {
      while (!signal.aborted) {
        if (!dirty) {
          const timer = new AbortController();
          wake = () => timer.abort();
          await sleep(10_000, undefined, {
            signal: AbortSignal.any([signal, timer.signal]),
          }).catch(() => {});
          wake = undefined;
        }
        if (signal.aborted) return;
        dirty = false;
        await this.post(
          'engine',
          { workerId, metrics: python.snapshot(concurrency ?? 1) },
          signal,
        ).catch((error) => {
          if (!signal.aborted) this.report('engine', error);
        });
      }
    } finally {
      off();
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
        await sleep(delay, undefined, { signal }).catch(() => {});
        delay = Math.min(30000, 2 * delay);
      }
    }
  }
}
