import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import type {
  CaseResult,
  ExamBatchSubmitInput,
  ExamQuestionSummary,
  ExamSessionSummary,
  OjClearResult,
  OjSummary,
  PublicProblem,
  SubmissionInput,
  Submission,
  SubmissionDetail,
} from '@sdut/oj-contracts';
import { EventBus } from '../common/events';
import {
  isOjLanguageEnabled,
  ojEnabled as enabled,
} from '../common/oj-languages';
import {
  lockStudyRecords,
  assertStudyRevision,
} from '../common/study-revision';

export { enabled };

export const uuid = (s: unknown): s is string =>
  typeof s === 'string' &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(s);

function sanitizeResults(
  results: CaseResult[] | null,
  mode: SubmissionInput['mode'],
  compact = false,
): CaseResult[] | null {
  if (!Array.isArray(results)) return results;
  return results.map((item) => {
    const base: CaseResult = {
      index: item.index,
      verdict: item.verdict,
      timeMs: item.timeMs,
      ...(item.memoryKb !== undefined ? { memoryKb: item.memoryKb } : {}),
    };
    if (mode !== 'run') return base;
    if (item.message !== undefined) base.message = item.message;
    if (!compact) {
      if (item.actual !== undefined) base.actual = item.actual;
      if (item.truncated) base.truncated = true;
    }
    return base;
  });
}
const fields = `s.id AS "submissionId",p.question_code AS "questionCode",p.revision,s.mode,s.status,s.verdict,s.score,p.max_score AS "maxScore",s.created_at AS "createdAt",s.finished_at AS "finishedAt",s.results`;

@Injectable()
export class OjService {
  constructor(
    private db: DataSource,
    private events: EventBus,
  ) {}
  private async assertNotPaused() {
    try {
      const [row] = await this.db.query(
        `SELECT value FROM oj_runtime_settings WHERE key='submissions_paused'`,
      );
      if (row?.value === true) {
        throw new ServiceUnavailableException('在线判题已临时暂停，请稍后再试');
      }
    } catch (err) {
      if (err instanceof ServiceUnavailableException) throw err;
    }
  }
  async problem(code: string): Promise<PublicProblem> {
    const [p] = await this.db.query(
      `SELECT p.question_code AS "questionCode",p.revision,p.config,p.max_score AS "maxScore",
 jsonb_agg(jsonb_build_object('index',c.case_index,'input',c.input,'expected',c.expected) ORDER BY c.case_index) AS examples
 FROM oj_problems p JOIN questions q ON q.unique_code=p.question_code JOIN oj_test_cases c ON c.problem_id=p.id
 WHERE p.active AND q.status AND p.question_code=$1 AND c.is_public GROUP BY p.id`,
      [code],
    );
    if (!p || !isOjLanguageEnabled(p.config?.language))
      throw new NotFoundException('题目尚未开放');
    return p;
  }
  async submit(user: string, b: SubmissionInput, revision = '0') {
    if (!enabled()) throw new ServiceUnavailableException('判题服务未启用');
    await this.assertNotPaused();
    const isExam = b?.examSessionId !== undefined && b.examSessionId !== null;
    if (
      !uuid(b?.requestId) ||
      typeof b.questionCode !== 'string' ||
      !['run', 'submit'].includes(b.mode) ||
      typeof b.sourceCode !== 'string' ||
      !b.sourceCode.trim() ||
      b.sourceCode.includes('\0') ||
      Buffer.byteLength(b.sourceCode) > 65536 ||
      (isExam && !uuid(b.examSessionId))
    )
      throw new BadRequestException('提交格式无效');
    const examSessionId = isExam ? b.examSessionId : null;
    const created = await this.db.transaction(async (m) => {
      await lockStudyRecords(m, user);
      await assertStudyRevision(m, user, 'attempts', revision);
      const [prior] = await m.query(
        `SELECT s.id,p.question_code,s.mode,s.source_code FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND s.request_id=$2`,
        [user, b.requestId],
      );
      if (prior) {
        if (
          prior.question_code !== b.questionCode ||
          prior.mode !== b.mode ||
          prior.source_code !== b.sourceCode
        )
          throw new ConflictException('提交编号已被使用');
        return { id: prior.id, fresh: false };
      }
      const [p] = await m.query(
        `SELECT p.id,p.config FROM oj_problems p JOIN questions q ON q.unique_code=p.question_code
 WHERE p.active AND q.status AND p.question_code=$1 AND EXISTS(SELECT 1 FROM oj_test_cases WHERE problem_id=p.id AND is_public) FOR SHARE OF p`,
        [b.questionCode],
      );
      if (!p) throw new NotFoundException('题目尚未开放');
      if (!isOjLanguageEnabled(p.config?.language))
        throw new ServiceUnavailableException('该语言判题尚未开放');
      if (Buffer.byteLength(b.sourceCode) > p.config.codeBytes)
        throw new BadRequestException('代码长度超过限制');
      const [limit] = await m.query(
        examSessionId
          ? `SELECT count(*) FILTER (WHERE status IN ('pending','running') AND exam_session_id IS NOT NULL) AS outstanding,count(*) FILTER (WHERE created_at>now()-interval '1 minute' AND exam_session_id IS NOT NULL) AS recent FROM oj_submissions WHERE user_id=$1 AND exam_session_id IS NOT NULL AND (status IN ('pending','running') OR created_at>now()-interval '1 minute')`
          : `SELECT count(*) FILTER (WHERE status IN ('pending','running') AND exam_session_id IS NULL) AS outstanding,count(*) FILTER (WHERE created_at>now()-interval '1 minute' AND exam_session_id IS NULL) AS recent FROM oj_submissions WHERE user_id=$1 AND exam_session_id IS NULL AND (status IN ('pending','running') OR created_at>now()-interval '1 minute')`,
        [user],
      );
      const maxOutstanding = examSessionId ? 30 : 3;
      const maxRecent = examSessionId ? 60 : 20;
      if (+limit.outstanding >= maxOutstanding || +limit.recent >= maxRecent)
        throw new HttpException('请稍后再提交', 429);
      const [row] = await m.query(
        `INSERT INTO oj_submissions(user_id,problem_id,request_id,mode,source_code,study_revision,exam_session_id) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [user, p.id, b.requestId, b.mode, b.sourceCode, revision, examSessionId],
      );
      return { id: row.id, fresh: true };
    });
    if (created.fresh)
      await this.events.publish('oj.submitted', { submissionId: created.id });
    return this.detail(user, created.id);
  }
  async detail(user: string, id: string): Promise<SubmissionDetail> {
    if (!uuid(id)) throw new BadRequestException('提交编号无效');
    const [row] = await this.db.query(
      `SELECT ${fields},s.source_code AS "sourceCode" FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND s.id=$2`,
      [user, id],
    );
    if (!row) throw new NotFoundException('提交不存在');
    return { ...row, results: sanitizeResults(row.results, row.mode) };
  }
  async history(user: string, code?: string): Promise<Submission[]> {
    const rows: Submission[] = await this.db.query(
      `SELECT ${fields} FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND ($2::varchar IS NULL OR p.question_code=$2) ORDER BY s.created_at DESC LIMIT 50`,
      [user, code ?? null],
    );
    return rows.map((row) => ({
      ...row,
      results: sanitizeResults(row.results, row.mode, true),
    }));
  }
  async summary(user: string): Promise<OjSummary> {
    const [row] = await this.db.query(
      `SELECT count(*)::int AS total, max(created_at) AS "latestAt" FROM oj_submissions WHERE user_id=$1`,
      [user],
    );
    return {
      total: Number(row?.total || 0),
      latestAt: row?.latestAt ? new Date(row.latestAt).toISOString() : null,
    };
  }
  async removeOne(user: string, id: string): Promise<{ deleted: boolean }> {
    if (!uuid(id)) throw new BadRequestException('提交编号无效');
    const [existing] = await this.db.query(
      `SELECT status FROM oj_submissions WHERE user_id=$1 AND id=$2`,
      [user, id],
    );
    if (!existing) throw new NotFoundException('提交不存在');
    if (existing.status === 'pending' || existing.status === 'running') {
      throw new ConflictException('正在判题的提交暂无法删除');
    }
    await this.db.query(
      `DELETE FROM oj_submissions WHERE user_id=$1 AND id=$2 AND status NOT IN ('pending','running')`,
      [user, id],
    );
    return { deleted: true };
  }
  async removeAll(user: string): Promise<OjClearResult> {
    const [active] = await this.db.query(
      `SELECT count(*)::int AS n FROM oj_submissions WHERE user_id=$1 AND status IN ('pending','running')`,
      [user],
    );
    const removed: { id: string }[] = await this.db.query(
      `DELETE FROM oj_submissions WHERE user_id=$1 AND status NOT IN ('pending','running') RETURNING id`,
      [user],
    );
    return {
      deleted: removed.length,
      skippedActive: Number(active?.n || 0),
    };
  }
  async batchSubmitExam(
    user: string,
    sessionId: string,
    body: ExamBatchSubmitInput,
    revision = '0',
  ): Promise<ExamSessionSummary> {
    if (!enabled()) throw new ServiceUnavailableException('判题服务未启用');
    await this.assertNotPaused();
    if (
      !uuid(sessionId) ||
      !Array.isArray(body?.items) ||
      body.items.length > 50
    )
      throw new BadRequestException('批量提交格式无效');
    const validItems = body.items.filter(
      (item) => typeof item?.sourceCode === 'string' && item.sourceCode.trim(),
    );
    for (const item of validItems) {
      if (
        !uuid(item.requestId) ||
        typeof item.questionCode !== 'string' ||
        item.sourceCode.includes('\0') ||
        Buffer.byteLength(item.sourceCode) > 65536
      )
        throw new BadRequestException('批量提交包含无效题目或代码');
    }
    const createdIds: string[] = [];
    if (validItems.length) {
      await this.db.transaction(async (m) => {
        await lockStudyRecords(m, user);
        await assertStudyRevision(m, user, 'attempts', revision);
        const [limit] = await m.query(
          `SELECT count(*) FILTER (WHERE status IN ('pending','running')) AS outstanding FROM oj_submissions WHERE user_id=$1 AND exam_session_id IS NOT NULL AND status IN ('pending','running')`,
          [user],
        );
        let outstanding = Number(limit?.outstanding || 0);
        for (const item of validItems) {
          const [prior] = await m.query(
            `SELECT s.id,p.question_code,s.source_code FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND s.request_id=$2`,
            [user, item.requestId],
          );
          if (prior) {
            if (
              prior.question_code !== item.questionCode ||
              prior.source_code !== item.sourceCode
            )
              throw new ConflictException('交卷提交编号冲突');
            continue;
          }
          const [p] = await m.query(
            `SELECT p.id,p.config FROM oj_problems p JOIN questions q ON q.unique_code=p.question_code
 WHERE p.active AND q.status AND p.question_code=$1 AND EXISTS(SELECT 1 FROM oj_test_cases WHERE problem_id=p.id AND is_public) FOR SHARE OF p`,
            [item.questionCode],
          );
          if (!p || !isOjLanguageEnabled(p.config?.language))
            throw new ServiceUnavailableException('试卷中包含暂未开放的判题题目');
          if (Buffer.byteLength(item.sourceCode) > p.config.codeBytes)
            throw new BadRequestException('存在代码长度超过限制的题目');
          if (outstanding >= 60)
            throw new HttpException('当前在途考试判题任务过多，请稍后重试', 429);
          const [row] = await m.query(
            `INSERT INTO oj_submissions(user_id,problem_id,request_id,mode,source_code,study_revision,exam_session_id) VALUES($1,$2,$3,'submit',$4,$5,$6) RETURNING id`,
            [user, p.id, item.requestId, item.sourceCode, revision, sessionId],
          );
          createdIds.push(row.id);
          outstanding += 1;
        }
      });
    }
    for (const id of createdIds) {
      await this.events.publish('oj.submitted', { submissionId: id });
    }
    return this.examSummary(user, sessionId);
  }
  async examSummary(
    user: string,
    sessionId: string,
  ): Promise<ExamSessionSummary> {
    if (!uuid(sessionId)) throw new BadRequestException('考试编号无效');
    const rows: ExamQuestionSummary[] = await this.db.query(
      `WITH ranked AS (
         SELECT
           p.question_code,
           p.max_score,
           s.id,
           s.status,
           s.verdict,
           s.score,
           s.created_at,
           row_number() OVER (PARTITION BY p.question_code ORDER BY s.created_at DESC, s.id DESC) AS rn_latest,
           row_number() OVER (PARTITION BY p.question_code ORDER BY (s.verdict = 'AC') DESC, coalesce(s.score, 0) DESC, s.created_at ASC) AS rn_best
         FROM oj_submissions s
         JOIN oj_problems p ON p.id = s.problem_id
         WHERE s.user_id = $1 AND s.exam_session_id = $2 AND s.mode = 'submit'
       )
       SELECT
         question_code AS "questionCode",
         count(*)::int AS attempts,
         coalesce(max(max_score) FILTER (WHERE verdict = 'AC'), 0)::int AS "bestScore",
         max(max_score)::int AS "maxScore",
         coalesce(bool_or(verdict = 'AC'), false) AS passed,
         count(*) FILTER (WHERE status IN ('pending','running'))::int AS pending,
         count(*) FILTER (WHERE status = 'failed' AND verdict = 'SE')::int AS "failedSystem",
         max(id::text) FILTER (WHERE rn_latest = 1) AS "latestSubmissionId",
         max(status) FILTER (WHERE rn_latest = 1) AS "latestStatus",
         max(verdict) FILTER (WHERE rn_latest = 1) AS "latestVerdict",
         max(id::text) FILTER (WHERE rn_best = 1 AND verdict = 'AC') AS "bestSubmissionId"
       FROM ranked
       GROUP BY question_code`,
      [user, sessionId],
    );
    const totalScore = rows.reduce((sum, r) => sum + r.bestScore, 0);
    const maxScore = rows.reduce((sum, r) => sum + r.maxScore, 0);
    const pendingCount = rows.filter((r) => !r.passed && r.pending > 0).length;
    const failedSystemCount = rows.filter(
      (r) => !r.passed && r.pending === 0 && r.failedSystem > 0,
    ).length;
    return {
      sessionId,
      questions: rows,
      totalScore,
      maxScore,
      pendingCount,
      failedSystemCount,
    };
  }
  async requeueExamSe(
    user: string,
    sessionId: string,
  ): Promise<ExamSessionSummary> {
    if (!enabled()) throw new ServiceUnavailableException('判题服务未启用');
    await this.assertNotPaused();
    if (!uuid(sessionId)) throw new BadRequestException('考试编号无效');
    const updated: { id: string }[] = await this.db.query(
      `UPDATE oj_submissions
       SET status='pending', verdict=NULL, retry_count=0, started_at=NULL, finished_at=NULL,
           worker_id=NULL, lease_token=NULL, lease_expires_at=NULL
       WHERE user_id=$1 AND exam_session_id=$2 AND mode='submit' AND status='failed' AND verdict='SE'
       RETURNING id`,
      [user, sessionId],
    );
    for (const row of updated) {
      await this.events.publish('oj.submitted', { submissionId: row.id });
    }
    return this.examSummary(user, sessionId);
  }
}
