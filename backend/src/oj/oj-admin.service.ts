import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import type {
  Language,
  OjAdminAuditLog,
  OjAdminOverview,
  OjAdminQueueMetrics,
  OjAdminSubmission,
  OjAdminWorker,
} from '@sdut/oj-contracts';
import { EventBus } from '../common/events';
import { OjDispatchService } from './oj-dispatch.service';
import { uuid } from './oj.service';

@Injectable()
export class OjAdminService {
  constructor(
    private readonly db: DataSource,
    private readonly dispatch: OjDispatchService,
    private readonly events: EventBus,
  ) {}

  private async audit(
    adminId: string,
    action: string,
    target: string | null = null,
    detail: Record<string, unknown> | null = null,
  ) {
    await this.db.query(
      `INSERT INTO oj_admin_audit_logs(admin_id, action, target, detail) VALUES($1, $2, $3, $4::jsonb)`,
      [adminId, action, target, detail ? JSON.stringify(detail) : null],
    );
  }

  async overview(): Promise<OjAdminOverview> {
    const status = await this.dispatch.status();
    const [q] = await this.db.query(`
      SELECT
        count(*) FILTER (WHERE status = 'pending')::int AS pending,
        count(*) FILTER (WHERE status = 'running')::int AS running,
        count(*) FILTER (WHERE sync_pending)::int AS "syncPending",
        count(*) FILTER (WHERE status = 'finished' AND created_at > now() - interval '24 hours')::int AS "finished24h",
        count(*) FILTER (WHERE status = 'failed' AND created_at > now() - interval '24 hours')::int AS "failed24h",
        count(*) FILTER (WHERE verdict = 'SE' AND created_at > now() - interval '24 hours')::int AS "se24h",
        round(avg(extract(epoch FROM (started_at - created_at)) * 1000)
          FILTER (WHERE started_at IS NOT NULL AND created_at > now() - interval '24 hours'))::int AS "avgQueueMs24h",
        round(avg(extract(epoch FROM (finished_at - started_at)) * 1000)
          FILTER (WHERE started_at IS NOT NULL AND finished_at IS NOT NULL AND created_at > now() - interval '24 hours'))::int AS "avgExecMs24h"
      FROM oj_submissions
    `);
    const workerRows: {
      worker_id: string;
      language: Language;
      last_seen_at: string;
      engine_metrics: OjAdminWorker['engine'];
      engine_reported_at: string | null;
      online: boolean;
    }[] = await this.db.query(`
      SELECT
        worker_id,
        language,
        last_seen_at,
        CASE WHEN language='python' THEN engine_metrics END AS engine_metrics,
        engine_reported_at,
        (last_seen_at > now() - interval '45 seconds' AND
          NOT COALESCE(language='python' AND engine_reported_at > now() - interval '45 seconds'
            AND engine_metrics->>'active'='unavailable', false)) AS online
      FROM oj_workers
      ORDER BY online DESC, greatest(last_seen_at, engine_reported_at) DESC
      LIMIT 50
    `);
    const queue: OjAdminQueueMetrics = {
      pending: Number(q?.pending || 0),
      running: Number(q?.running || 0),
      syncPending: Number(q?.syncPending || 0),
      finished24h: Number(q?.finished24h || 0),
      failed24h: Number(q?.failed24h || 0),
      se24h: Number(q?.se24h || 0),
      avgQueueMs24h:
        q?.avgQueueMs24h === null || q?.avgQueueMs24h === undefined
          ? null
          : Number(q.avgQueueMs24h),
      avgExecMs24h:
        q?.avgExecMs24h === null || q?.avgExecMs24h === undefined
          ? null
          : Number(q.avgExecMs24h),
    };
    const workers: OjAdminWorker[] = workerRows.map((w) => ({
      workerId: w.worker_id,
      language: w.language,
      lastSeenAt: new Date(w.last_seen_at).toISOString(),
      online: Boolean(w.online),
      ...(w.engine_metrics && w.engine_reported_at
        ? {
            engine: w.engine_metrics,
            reportedAt: new Date(w.engine_reported_at).toISOString(),
          }
        : {}),
    }));
    return {
      enabled: status.enabled,
      paused: Boolean(status.paused),
      languages: status.languages,
      queue,
      workers,
    };
  }

  /** Never expose source_code or user PII in admin listing. */
  async submissions(filter: {
    status?: string;
    verdict?: string;
    language?: string;
  }): Promise<OjAdminSubmission[]> {
    const allowedStatus = ['pending', 'running', 'finished', 'failed', 'cancelled'];
    const allowedVerdict = ['AC', 'WA', 'PE', 'CE', 'RE', 'TLE', 'MLE', 'OLE', 'SE'];
    const allowedLang = ['mysql', 'python'];
    const status =
      filter.status && allowedStatus.includes(filter.status)
        ? filter.status
        : null;
    const verdict =
      filter.verdict && allowedVerdict.includes(filter.verdict)
        ? filter.verdict
        : null;
    const language =
      filter.language && allowedLang.includes(filter.language)
        ? filter.language
        : null;
    return this.db.query(
      `SELECT
         s.id AS "submissionId",
         p.question_code AS "questionCode",
         q.pid,
         p.config->>'language' AS language,
         s.mode,
         s.status,
         s.verdict,
         s.score,
         p.max_score AS "maxScore",
         s.retry_count AS "retryCount",
         (s.exam_session_id IS NOT NULL) AS "isExam",
         s.created_at AS "createdAt",
         s.finished_at AS "finishedAt"
       FROM oj_submissions s
       JOIN oj_problems p ON p.id = s.problem_id
       JOIN questions q ON q.unique_code = p.question_code
       WHERE ($1::text IS NULL OR s.status = $1)
         AND ($2::text IS NULL OR s.verdict = $2)
         AND ($3::text IS NULL OR p.config->>'language' = $3)
       ORDER BY s.created_at DESC
       LIMIT 50`,
      [status, verdict, language],
    );
  }

  async setPaused(adminId: string, paused: boolean, reason?: string) {
    if (typeof paused !== 'boolean') {
      throw new BadRequestException('paused 必须为布尔值');
    }
    const cleanReason =
      typeof reason === 'string' ? reason.trim().slice(0, 200) : '';
    await this.db.query(
      `INSERT INTO oj_runtime_settings(key, value, updated_at, updated_by)
       VALUES ('submissions_paused', $1::jsonb, now(), $2)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`,
      [JSON.stringify(paused), adminId],
    );
    this.dispatch.invalidatePauseCache();
    await this.audit(
      adminId,
      paused ? 'pause_submissions' : 'resume_submissions',
      'submissions_paused',
      cleanReason ? { reason: cleanReason } : null,
    );
    return { paused };
  }

  async requeueSe(adminId: string) {
    const updated: { id: string }[] = await this.db.query(
      `UPDATE oj_submissions
       SET status = 'pending', verdict = NULL, retry_count = 0,
           started_at = NULL, finished_at = NULL,
           worker_id = NULL, lease_token = NULL, lease_expires_at = NULL
       WHERE status = 'failed' AND verdict = 'SE'
         AND created_at > now() - interval '24 hours'
       RETURNING id`,
    );
    for (const row of updated) {
      await this.events.publish('oj.submitted', { submissionId: row.id });
    }
    await this.audit(adminId, 'requeue_se', null, { count: updated.length });
    return { requeued: updated.length };
  }

  async requeueOne(adminId: string, id: string) {
    if (!uuid(id)) throw new BadRequestException('提交编号无效');
    const [existing] = await this.db.query(
      `SELECT status FROM oj_submissions WHERE id = $1`,
      [id],
    );
    if (!existing) throw new NotFoundException('提交不存在');
    if (existing.status === 'pending' || existing.status === 'running') {
      throw new ConflictException('该提交正在排队或判题中');
    }
    await this.db.query(
      `UPDATE oj_submissions
       SET status = 'pending', verdict = NULL, score = NULL, results = NULL,
           retry_count = 0, started_at = NULL, finished_at = NULL,
           worker_id = NULL, lease_token = NULL, lease_expires_at = NULL,
           sync_pending = false
       WHERE id = $1`,
      [id],
    );
    await this.events.publish('oj.submitted', { submissionId: id });
    await this.audit(adminId, 'requeue_submission', id, {
      previousStatus: existing.status,
    });
    return { requeued: true };
  }

  async auditLogs(): Promise<OjAdminAuditLog[]> {
    return this.db.query(
      `SELECT id, admin_id AS "adminId", action, target, detail, created_at AS "createdAt"
       FROM oj_admin_audit_logs
       ORDER BY created_at DESC
       LIMIT 30`,
    );
  }
}
