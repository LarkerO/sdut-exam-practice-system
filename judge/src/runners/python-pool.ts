import type { JudgeTask } from '@sdut/oj-contracts/worker';
import type { EngineIssue, PythonMetrics } from '@sdut/oj-contracts';
import { EngineError } from '../sandbox/go-judge';
import {
  checkPythonSandbox,
  judgePython,
  SandboxFailure,
  type PythonEngine,
} from './python';

function raceAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      },
    );
  });
}

class EngineHealth {
  private probe?: Promise<void>;
  private nextCheck = 0;
  private failures = 0;
  ready = false;

  constructor(
    readonly engine: PythonEngine,
    private onIssue: (reason: EngineIssue) => void,
    private lifecycle?: AbortSignal,
    private onChange?: () => void,
  ) {}

  fail(error: unknown) {
    const now = performance.now();
    const wasReady = this.ready;
    const alreadyDown = !this.ready && now < this.nextCheck;
    this.ready = false;
    if (!alreadyDown) this.failures++;
    const reason =
      error instanceof EngineError
        ? error.reason
        : error instanceof SandboxFailure && error.message !== 'sandbox-start'
          ? (error.message as EngineIssue)
          : error instanceof Error && error.message === 'Probe timeout'
            ? 'timeout'
            : 'sandbox';
    this.onIssue(reason);
    if (wasReady) this.onChange?.();
    if (alreadyDown) return;
    const delay = this.failures >= 3 ? 30_000 : this.failures * 1000;
    this.nextCheck = now + delay;
    console.warn(
      JSON.stringify({
        engine: this.engine.name,
        reason,
        retryMs: delay,
      }),
    );
  }

  async check(signal: AbortSignal) {
    signal.throwIfAborted();
    if (!this.probe && performance.now() >= this.nextCheck) {
      const probeSignal = this.lifecycle ?? new AbortController().signal;
      const previousFailures = this.failures;
      this.probe = checkPythonSandbox(this.engine, probeSignal)
        .then(() => {
          if (this.failures !== previousFailures) return;
          const wasReady = this.ready;
          this.ready = true;
          this.failures = 0;
          this.nextCheck = performance.now() + 30_000;
          if (!wasReady) this.onChange?.();
        })
        .catch((error) => {
          if (!probeSignal.aborted) this.fail(error);
        })
        .finally(() => {
          this.probe = undefined;
        });
    }
    if (this.probe) await raceAbort(this.probe, signal);
  }
}

export class PythonPool {
  private primary: EngineHealth;
  private backup?: EngineHealth;
  private backupQueue = Promise.resolve();
  private listeners = new Set<() => void>();
  private lastActive: PythonMetrics['active'] = 'unavailable';
  private counters: Omit<PythonMetrics, 'active' | 'fallback' | 'concurrency'> =
    {
      running: 0,
      completed: 0,
      failures: 0,
      fallbackCount: 0,
      lastMs: null,
      lastIssue: null,
      lastIssueAt: null,
    };

  issue = (reason: EngineIssue) => {
    this.counters.failures++;
    this.counters.lastIssue = reason;
    this.counters.lastIssueAt = Date.now();
  };

  private activeEngine() {
    return this.primary.ready
      ? this.primary
      : this.backup?.ready
        ? this.backup
        : undefined;
  }

  private notify = () => {
    const active = this.activeEngine()?.engine.name ?? 'unavailable';
    if (active === this.lastActive) return;
    this.lastActive = active;
    for (const listener of this.listeners) listener();
  };

  onStateChange(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  snapshot(concurrency: number): PythonMetrics {
    const active = this.activeEngine();
    return {
      ...this.counters,
      active: active?.engine.name ?? 'unavailable',
      fallback: !!active && active === this.backup,
      concurrency,
    };
  }

  constructor(
    primary: PythonEngine,
    backup?: PythonEngine,
    signal?: AbortSignal,
  ) {
    this.primary = new EngineHealth(primary, this.issue, signal, this.notify);
    if (backup) {
      if (backup.name !== 'bwrap') throw new Error('Invalid fallback');
      this.backup = new EngineHealth(backup, this.issue, signal, this.notify);
    }
  }

  // All consumers share one probe and one circuit per engine.
  async prepare(signal: AbortSignal) {
    await this.primary.check(signal);
    if (this.primary.ready) return;
    await this.backup?.check(signal);
    if (!this.backup?.ready) throw new Error('Python unavailable');
  }

  private async execute(
    health: EngineHealth,
    task: JudgeTask,
    signal: AbortSignal,
  ) {
    signal.throwIfAborted();
    if (!health.ready) throw new Error('Python unavailable');
    const started = performance.now();
    this.counters.running++;
    try {
      const results = await judgePython(health.engine, task, signal);
      this.counters.completed++;
      if (health === this.backup) this.counters.fallbackCount++;
      this.counters.lastMs = Math.ceil(performance.now() - started);
      return results;
    } catch (error) {
      const isEngineFailure =
        error instanceof EngineError ||
        error instanceof SandboxFailure ||
        (typeof (error as NodeJS.ErrnoException | null)?.code === 'string' &&
          health.engine.name !== 'go-judge');
      if (!signal.aborted && isEngineFailure) health.fail(error);
      throw error;
    } finally {
      this.counters.running--;
    }
  }

  async judge(task: JudgeTask, signal: AbortSignal) {
    if (this.primary.ready) {
      try {
        return await this.execute(this.primary, task, signal);
      } catch (error) {
        signal.throwIfAborted();
        if (!this.backup || !(error instanceof EngineError) || error.uncertain)
          throw error;
      }
    }
    const backup = this.backup;
    if (!backup) throw new Error('Python unavailable');
    // Serialize fallback tasks under the legacy container's 1 CPU / 64 PID budget.
    // Re-run the full submission so its cases always use the same interpreter.
    const queued = this.backupQueue.then(async () => {
      signal.throwIfAborted();
      await backup.check(signal);
      return this.execute(backup, task, signal);
    });
    this.backupQueue = queued.then(
      () => {},
      () => {},
    );
    return raceAbort(queued, signal);
  }
}
