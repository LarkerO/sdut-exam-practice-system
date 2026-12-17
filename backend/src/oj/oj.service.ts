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
  PublicProblem,
  SubmissionInput,
  Submission,
} from '@sdut/oj-contracts';
import { EventBus } from '../common/events';
import {
  lockStudyRecords,
  assertStudyRevision,
} from '../common/study-revision';

export const uuid = (s: unknown): s is string =>
  typeof s === 'string' &&
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(s);
export function enabled() {
  return (
    process.env.OJ_ENABLED === 'true' &&
    (process.env.OJ_WORKER_TOKEN?.length || 0) >= 32
  );
}
const fields = `s.id AS "submissionId",p.question_code AS "questionCode",p.revision,s.mode,s.status,s.verdict,s.score,p.max_score AS "maxScore",s.created_at AS "createdAt",s.finished_at AS "finishedAt",s.results`;

@Injectable()
export class OjService {
  constructor(
    private db: DataSource,
    private events: EventBus,
  ) {}
  async problem(code: string): Promise<PublicProblem> {
    const [p] = await this.db.query(
      `SELECT p.question_code AS "questionCode",p.revision,p.config,p.max_score AS "maxScore",
 jsonb_agg(jsonb_build_object('index',c.case_index,'input',c.input,'expected',c.expected) ORDER BY c.case_index) AS examples
 FROM oj_problems p JOIN questions q ON q.unique_code=p.question_code JOIN oj_test_cases c ON c.problem_id=p.id
 WHERE p.active AND q.status AND p.question_code=$1 AND c.is_public GROUP BY p.id`,
      [code],
    );
    if (!p) throw new NotFoundException('题目尚未开放');
    return p;
  }
  async submit(user: string, b: SubmissionInput, revision = '0') {
    if (!enabled()) throw new ServiceUnavailableException('判题服务未启用');
    if (
      !uuid(b?.requestId) ||
      typeof b.questionCode !== 'string' ||
      !['run', 'submit'].includes(b.mode) ||
      typeof b.sourceCode !== 'string' ||
      !b.sourceCode.trim() ||
      b.sourceCode.includes('\0') ||
      Buffer.byteLength(b.sourceCode) > 65536
    )
      throw new BadRequestException('提交格式无效');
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
      if (Buffer.byteLength(b.sourceCode) > p.config.codeBytes)
        throw new BadRequestException('代码长度超过限制');
      const [limit] = await m.query(
        `SELECT count(*) FILTER (WHERE status IN ('pending','running')) AS outstanding,count(*) FILTER (WHERE created_at>now()-interval '1 minute') AS recent FROM oj_submissions WHERE user_id=$1 AND (status IN ('pending','running') OR created_at>now()-interval '1 minute')`,
        [user],
      );
      if (+limit.outstanding >= 3 || +limit.recent >= 20)
        throw new HttpException('请稍后再提交', 429);
      const [row] = await m.query(
        `INSERT INTO oj_submissions(user_id,problem_id,request_id,mode,source_code,study_revision) VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,
        [user, p.id, b.requestId, b.mode, b.sourceCode, revision],
      );
      return { id: row.id, fresh: true };
    });
    if (created.fresh)
      await this.events.publish('oj.submitted', { submissionId: created.id });
    return this.detail(user, created.id);
  }
  async detail(
    user: string,
    id: string,
  ): Promise<Submission & { sourceCode: string }> {
    if (!uuid(id)) throw new BadRequestException('提交编号无效');
    const [row] = await this.db.query(
      `SELECT ${fields},s.source_code AS "sourceCode" FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND s.id=$2`,
      [user, id],
    );
    if (!row) throw new NotFoundException('提交不存在');
    return row;
  }
  history(user: string, code?: string): Promise<Submission[]> {
    return this.db.query(
      `SELECT ${fields} FROM oj_submissions s JOIN oj_problems p ON p.id=s.problem_id WHERE s.user_id=$1 AND ($2::varchar IS NULL OR p.question_code=$2) ORDER BY s.created_at DESC LIMIT 50`,
      [user, code ?? null],
    );
  }
}
