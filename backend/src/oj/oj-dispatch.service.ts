import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import type {
  Claim,
  EngineReport,
  Completion,
  Lease,
  JudgeTask,
} from '@sdut/oj-contracts/worker';
import type {
  CaseResult,
  Language,
  LanguageStatus,
  OjStatus,
  SqlTable,
} from '@sdut/oj-contracts';
import { EventBus, OjFinishedEvent } from '../common/events';
import { enabledOjLanguages, OJ_LANGUAGES } from '../common/oj-languages';
import { enabled, uuid } from './oj.service';

const leaseSeconds = 30;
const workerOnlineMs = 45_000;
const maxMessageChars = 400;
const maxTextBytes = 8192;
const maxTableColumns = 50;
const maxTableRows = 50;
const maxColumnChars = 120;
const maxCellChars = 300;
const maxTableBytes = 32_768;
const current = `id=$1 AND worker_id=$2 AND lease_token=$3 AND status='running' AND lease_expires_at>clock_timestamp()`;
const release = `lease_token=NULL,worker_id=NULL,lease_expires_at=NULL`;
const retry = `${release},status=CASE WHEN retry_count<2 THEN 'pending' ELSE 'failed' END,
 verdict=CASE WHEN retry_count>=2 THEN 'SE' END,finished_at=CASE WHEN retry_count>=2 THEN now() END,
 retry_count=least(2,retry_count+1)`;
function validWorker(id: unknown) {
  return typeof id === 'string' && /^[A-Za-z0-9_.-]{1,64}$/.test(id);
}
function params(b: Lease) {
  if (!uuid(b?.submissionId) || !uuid(b.leaseToken) || !validWorker(b.workerId))
    throw new BadRequestException('任务凭证格式无效');
  return [b.submissionId, b.workerId, b.leaseToken];
}
function truncateChars(value: string, max: number): [string, boolean] {
  if (value.length <= max) return [value, false];
  return [value.slice(0, max) + '…', true];
}
function truncateBytes(value: string, max: number): [string, boolean] {
  if (Buffer.byteLength(value) <= max) return [value, false];
  let end = Math.min(value.length, max);
  while (end > 0 && Buffer.byteLength(value.slice(0, end)) > max) {
    end -= Math.max(1, Math.floor((Buffer.byteLength(value.slice(0, end)) - max) / 2));
  }
  return [value.slice(0, end), true];
}
function cleanTable(
  raw: unknown,
): { table: SqlTable; truncated: boolean } | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as { columns?: unknown; rows?: unknown };
  if (!Array.isArray(candidate.columns) || !Array.isArray(candidate.rows))
    return null;
  let truncated = candidate.columns.length > maxTableColumns;
  const columns: string[] = [];
  for (const col of candidate.columns.slice(0, maxTableColumns)) {
    if (typeof col !== 'string') return null;
    const [text, cut] = truncateChars(col, maxColumnChars);
    if (cut) truncated = true;
    columns.push(text);
  }
  const rows: (string | null)[][] = [];
  let bytes = Buffer.byteLength(JSON.stringify(columns));
  if (candidate.rows.length > maxTableRows) truncated = true;
  for (const row of candidate.rows.slice(0, maxTableRows)) {
    if (!Array.isArray(row)) return null;
    if (row.length > maxTableColumns) truncated = true;
    const cells: (string | null)[] = [];
    for (const cell of row.slice(0, maxTableColumns)) {
      if (cell === null) {
        cells.push(null);
      } else if (typeof cell === 'string') {
        const [text, cut] = truncateChars(cell, maxCellChars);
        if (cut) truncated = true;
        cells.push(text);
      } else {
        return null;
      }
    }
    const rowBytes = Buffer.byteLength(JSON.stringify(cells));
    if (bytes + rowBytes > maxTableBytes) {
      truncated = true;
      break;
    }
    bytes += rowBytes;
    rows.push(cells);
  }
  return { table: { columns, rows }, truncated };
}
function clean(
  result: CaseResult,
  index: number,
  allowFeedback: boolean,
): CaseResult {
  if (
    result?.index !== index ||
    !['AC', 'WA', 'CE', 'PE', 'RE', 'TLE', 'MLE', 'OLE'].includes(
      result.verdict,
    ) ||
    !Number.isSafeInteger(result.timeMs) ||
    result.timeMs < 0 ||
    (result.memoryKb !== undefined &&
      (!Number.isSafeInteger(result.memoryKb) || result.memoryKb < 0))
  )
    throw new BadRequestException('测试点结果无效');
  const cleaned: CaseResult = {
    index,
    verdict: result.verdict,
    timeMs: result.timeMs,
    ...(result.memoryKb !== undefined ? { memoryKb: result.memoryKb } : {}),
  };
  if (!allowFeedback) return cleaned;
  if (typeof result.message === 'string' && result.message.trim()) {
    const normalized = result.message.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').trim();
    const [text] = truncateChars(normalized, maxMessageChars);
    if (text) cleaned.message = text;
  }
  let truncated = Boolean(result.truncated);
  if (typeof result.actual === 'string') {
    const [text, cut] = truncateBytes(result.actual, maxTextBytes);
    cleaned.actual = text;
    if (cut) truncated = true;
  } else if (result.actual !== undefined) {
    const parsed = cleanTable(result.actual);
    if (parsed) {
      cleaned.actual = parsed.table;
      if (parsed.truncated) truncated = true;
    }
  }
  if (truncated) cleaned.truncated = true;
  return cleaned;
}
@Injectable()
export class OjDispatchService implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private busy = false;
  private stopping = false;
  private logger = new Logger(OjDispatchService.name);
  private seenWorkers = new Map<string, { language: Language; at: number }>();
  private persistedWorkers = new Map<string, number>();
  private pauseCache: { value: boolean; expires: number } | null = null;
  constructor(
    private db: DataSource,
    private events: EventBus,
  ) {}
  invalidatePauseCache() {
    this.pauseCache = null;
  }
  async isSubmissionsPaused(): Promise<boolean> {
    if (this.pauseCache && Date.now() < this.pauseCache.expires) {
      return this.pauseCache.value;
    }
    try {
      const [row] = await this.db.query(
        `SELECT value FROM oj_runtime_settings WHERE key='submissions_paused'`,
      );
      const value = row?.value === true;
      this.pauseCache = { value, expires: Date.now() + 5_000 };
      return value;
    } catch {
      return false;
    }
  }
  private touchWorker(workerId: string, language?: Language) {
    const now = Date.now();
    const prev = this.seenWorkers.get(workerId);
    const lang = language ?? prev?.language;
    if (!lang) return;
    this.seenWorkers.set(workerId, { language: lang, at: now });
    const lastSaved = this.persistedWorkers.get(workerId) ?? 0;
    if (now - lastSaved >= 8_000) {
      this.persistedWorkers.set(workerId, now);
      void this.db
        .query(
          `INSERT INTO oj_workers(worker_id, language, last_seen_at)
           VALUES ($1, $2, now())
           ON CONFLICT (worker_id) DO UPDATE SET language = excluded.language, last_seen_at = now()`,
          [workerId, lang],
        )
        .catch(() => {});
    }
  }
  async status(): Promise<OjStatus> {
    const active = enabled();
    const activeLanguages = enabledOjLanguages();
    const cutoff = Date.now() - workerOnlineMs;
    const onlineIds: Record<Language, Set<string>> = {
      mysql: new Set(),
      python: new Set(),
    };
    for (const [id, info] of this.seenWorkers) {
      if (info.at < cutoff) {
        this.seenWorkers.delete(id);
        continue;
      }
      onlineIds[info.language].add(id);
    }
    if (active) {
      try {
        const rows: {
          worker_id: string;
          language: Language;
          unavailable: boolean;
        }[] = await this.db.query(
          `SELECT worker_id, language, (language='python' AND
              engine_reported_at > now() - interval '45 seconds' AND
              engine_metrics->>'active'='unavailable') AS unavailable
             FROM oj_workers
            WHERE last_seen_at > now() - interval '45 seconds'
               OR (language='python' AND
                   engine_reported_at > now() - interval '45 seconds' AND
                   engine_metrics->>'active'='unavailable')`,
        );
        for (const row of rows) {
          if (row.unavailable) {
            onlineIds.python.delete(row.worker_id);
            continue;
          }
          if (row.language === 'mysql' || row.language === 'python') {
            onlineIds[row.language].add(row.worker_id);
          }
        }
      } catch {
        /* Fall back to in-memory heartbeat map if table is unavailable. */
      }
    }
    const paused = active ? await this.isSubmissionsPaused() : false;
    const languages = {} as Record<Language, LanguageStatus>;
    for (const lang of OJ_LANGUAGES) {
      const langEnabled = active && activeLanguages.has(lang);
      const workers = langEnabled ? onlineIds[lang].size : 0;
      languages[lang] = {
        enabled: langEnabled,
        online: workers > 0,
        workers,
      };
    }
    return { enabled: active, paused, languages };
  }
  onModuleInit() {
    if (enabled()) this.timer = setInterval(() => void this.maintain(), 5000);
  }
  onModuleDestroy() {
    this.stopping = true;
    clearInterval(this.timer);
  }
  async maintain() {
    if (this.busy) return;
    this.busy = true;
    try {
      await this.requeue();
      const rows = await this.db.query(
        'SELECT id FROM oj_submissions WHERE sync_pending ORDER BY finished_at LIMIT 50',
      );
      for (const row of rows) await this.sync(row.id);
    } catch {
      this.logger.error('判题队列维护失败，将自动重试');
    } finally {
      this.busy = false;
    }
  }
  async engine(b: EngineReport) {
    const m = b?.metrics;
    const count = (v: number) => Number.isSafeInteger(v) && v >= 0;
    if (
      !validWorker(b?.workerId) ||
      !m ||
      !['go-judge', 'bwrap', 'docker', 'local-unsafe', 'unavailable'].includes(
        m.active,
      ) ||
      typeof m.fallback !== 'boolean' ||
      (m.fallback && m.active !== 'bwrap') ||
      ![
        m.concurrency,
        m.running,
        m.completed,
        m.fallbackCount,
        m.failures,
      ].every(count) ||
      m.concurrency < 1 ||
      m.concurrency > 8 ||
      m.running > m.concurrency ||
      m.fallbackCount > m.completed ||
      (m.lastMs !== null && !count(m.lastMs)) ||
      (m.lastIssue !== null &&
        ![
          'http',
          'internal',
          'protocol',
          'timeout',
          'connection',
          'sandbox',
          'process-limit',
          'no-space',
          'memory',
          'permission',
          'claim',
          'heartbeat',
          'complete',
          'fail',
        ].includes(m.lastIssue)) ||
      (m.lastIssueAt !== null &&
        (!count(m.lastIssueAt) || m.lastIssueAt > 8640000000000000))
    )
      throw new BadRequestException('引擎指标无效');
    const metrics: EngineReport['metrics'] = {
      active: m.active,
      fallback: m.fallback,
      concurrency: m.concurrency,
      running: m.running,
      completed: m.completed,
      fallbackCount: m.fallbackCount,
      failures: m.failures,
      lastMs: m.lastMs,
      lastIssue: m.lastIssue,
      lastIssueAt: m.lastIssueAt,
    };
    // Reporting alone must never make a worker eligible for submissions.
    await this.db.query(
      `INSERT INTO oj_workers(worker_id, language, last_seen_at, engine_metrics, engine_reported_at)
       VALUES ($1, 'python', 'epoch', $2::jsonb, now())
       ON CONFLICT (worker_id) DO UPDATE SET engine_metrics=excluded.engine_metrics,
       engine_reported_at=now() WHERE oj_workers.language='python'`,
      [b.workerId, JSON.stringify(metrics)],
    );
    return { accepted: true };
  }
  async claim(b: Claim, disconnected = () => false): Promise<JudgeTask | null> {
    if (!validWorker(b?.workerId) || !['python', 'mysql'].includes(b.language))
      throw new BadRequestException('节点或语言无效');
    const wait = b.waitSeconds ?? 0;
    if (!Number.isInteger(wait) || wait < 0 || wait > 15)
      throw new BadRequestException('等待时间无效');
    const deadline = Date.now() + wait * 1000;
    this.touchWorker(b.workerId, b.language);
    while (!this.stopping && !disconnected()) {
      const job = await this.take(b);
      this.touchWorker(b.workerId, b.language);
      if (job || Date.now() >= deadline) return job;
      // No locks or pool connections are held while waiting on other API instances.
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(1000, deadline - Date.now())),
      );
    }
    return null;
  }
  private async take(b: Claim): Promise<JudgeTask | null> {
    const task = await this.db.transaction(async (m) => {
      const [row] = await m.query(
        `WITH candidate AS (
 SELECT s.id FROM oj_submissions s JOIN oj_problems p ON s.problem_id=p.id
 WHERE s.status='pending' AND p.config->>'language'=$1 ORDER BY s.created_at,s.id LIMIT 1 FOR UPDATE OF s SKIP LOCKED
 ), claimed AS (UPDATE oj_submissions SET status='running',started_at=now(),worker_id=$2,lease_token=gen_random_uuid(),
 lease_expires_at=clock_timestamp()+interval '${leaseSeconds} seconds' WHERE id IN (SELECT id FROM candidate) RETURNING *)
 SELECT s.id AS "submissionId",s.lease_token AS "leaseToken",s.source_code AS "sourceCode",s.mode,p.id AS problem,p.config
 FROM claimed s JOIN oj_problems p ON p.id=s.problem_id`,
        [b.language, b.workerId],
      );
      if (!row) return null;
      const { problem, ...job } = row;
      const cases = await m.query(
        `SELECT case_index AS index,input,expected FROM oj_test_cases WHERE problem_id=$1 AND ($2='submit' OR is_public) ORDER BY case_index`,
        [problem, job.mode],
      );
      return { ...job, workerId: b.workerId, leaseSeconds, cases };
    });
    if (task)
      await this.events.publish('oj.started', {
        submissionId: task.submissionId,
      });
    return task;
  }
  async heartbeat(b: Lease) {
    const rows = await this.db.query(
      `WITH renewed AS (UPDATE oj_submissions SET lease_expires_at=clock_timestamp()+interval '${leaseSeconds} seconds' WHERE ${current} RETURNING id) SELECT id FROM renewed`,
      params(b),
    );
    if (!rows.length) throw new ConflictException('租约已失效');
    this.touchWorker(b.workerId);
    return { leaseSeconds };
  }
  fail(b: Lease) {
    if (!b) throw new BadRequestException('缺少任务凭证');
    return this.requeue(b);
  }
  private async requeue(b?: Lease) {
    const rows = await this.db.query(
      `WITH changed AS (UPDATE oj_submissions SET ${retry} WHERE ${b ? current : "status='running' AND lease_expires_at<=clock_timestamp()"} RETURNING id,status) SELECT * FROM changed`,
      b ? params(b) : [],
    );
    if (b && !rows.length) throw new ConflictException('租约已失效');
    for (const row of rows)
      if (row.status === 'failed')
        await this.events.publish('oj.failed', { submissionId: row.id });
    return { accepted: true };
  }
  async complete(b: Completion) {
    const args = params(b);
    await this.db.transaction(async (m) => {
      const [s] = await m.query(
        `SELECT problem_id,mode FROM oj_submissions WHERE ${current} FOR UPDATE`,
        args,
      );
      if (!s) throw new ConflictException('租约已失效');
      const cases: { index: number }[] = await m.query(
        `SELECT case_index AS index FROM oj_test_cases WHERE problem_id=$1 AND ($2='submit' OR is_public) ORDER BY case_index`,
        [s.problem_id, s.mode],
      );
      if (
        !cases.length ||
        !Array.isArray(b.results) ||
        b.results.length !== cases.length
      )
        throw new BadRequestException('测试点数量不符');
      const allowFeedback = s.mode === 'run';
      const results = cases.map((c, i) =>
        clean(b.results[i], c.index, allowFeedback),
      );
      const verdict = results.find((x) => x.verdict !== 'AC')?.verdict ?? 'AC';
      const [saved] = await m.query(
        `WITH done AS (UPDATE oj_submissions SET ${release},status='finished',finished_at=now(),results=$4::jsonb,verdict=$5,
 score=CASE WHEN mode='run' THEN NULL WHEN $5='AC' THEN (SELECT max_score FROM oj_problems WHERE id=problem_id) ELSE 0 END,
 sync_pending=(mode='submit') WHERE ${current} RETURNING id) SELECT id FROM done`,
        [...args, JSON.stringify(results), verdict],
      );
      if (!saved) throw new ConflictException('租约已失效');
    });
    await this.sync(b.submissionId);
    return { accepted: true };
  }
  private async sync(id: string) {
    try {
      const [event]: OjFinishedEvent[] = await this.db.query(
        `SELECT s.id AS "submissionId",s.user_id AS "userUuid",q.pid,s.verdict='AC' AS correct,
 floor(extract(epoch FROM s.created_at)*1000)::float8 AS "answeredAt",s.study_revision AS "studyRevision"
 FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id JOIN questions q ON q.unique_code=p.question_code WHERE s.id=$1 AND s.sync_pending`,
        [id],
      );
      if (!event) return;
      await this.events.publish('oj.finished', event);
      await this.db.query(
        'UPDATE oj_submissions SET sync_pending=false WHERE id=$1',
        [id],
      );
    } catch {
      this.logger.warn('判题记录同步失败，将自动重试');
    }
  }
}
