import type { JudgeTask } from '@sdut/oj-contracts/worker';
import { EngineError } from '../sandbox/go-judge';
import { checkPythonSandbox, judgePython, type PythonEngine } from './python';

class EngineHealth {
  private probe?: Promise<void>;
  private nextCheck = 0;
  private failures = 0;
  ready = false;

  constructor(readonly engine: PythonEngine) {}

  fail(error: unknown) {
    this.ready = false;
    this.failures++;
    const delay = this.failures >= 3 ? 30_000 : this.failures * 1000;
    this.nextCheck = performance.now() + delay;
    console.warn(
      JSON.stringify({
        engine: this.engine.name,
        reason: error instanceof EngineError ? error.reason : 'sandbox',
        retryMs: delay,
      }),
    );
  }

  async check(signal: AbortSignal) {
    signal.throwIfAborted();
    if (this.probe) return this.probe;
    if (performance.now() < this.nextCheck) return;
    const previousFailures = this.failures;
    this.probe = checkPythonSandbox(this.engine, signal)
      .then(() => {
        if (this.failures !== previousFailures) return;
        this.ready = true;
        this.failures = 0;
        this.nextCheck = performance.now() + 30_000;
      })
      .catch((error) => {
        signal.throwIfAborted();
        this.fail(error);
      })
      .finally(() => {
        this.probe = undefined;
      });
    return this.probe;
  }
}

export class PythonPool {
  private primary: EngineHealth;
  private backup?: EngineHealth;
  private backupQueue = Promise.resolve();

  constructor(primary: PythonEngine, backup?: PythonEngine) {
    this.primary = new EngineHealth(primary);
    if (backup) {
      if (backup.name !== 'bwrap') throw new Error('Invalid fallback');
      this.backup = new EngineHealth(backup);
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
    try {
      return await judgePython(health.engine, task, signal);
    } catch (error) {
      if (
        !signal.aborted &&
        (error instanceof EngineError ||
          health === this.backup ||
          health.engine.name !== 'go-judge')
      )
        health.fail(error);
      throw error;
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
    const result = this.backupQueue.then(async () => {
      await backup.check(signal);
      return this.execute(backup, task, signal);
    });
    this.backupQueue = result.then(
      () => {},
      () => {},
    );
    return result;
  }
}
