import type { QueryRunner } from 'typeorm';
import type { OjSeedProblem } from './oj-bank.types';

/**
 * Idempotently imports an immutable OJ bank revision inside a migration.
 * Never overwrites or deletes prior revisions referenced by existing submissions.
 */
export async function upsertOjBank(
  runner: QueryRunner,
  problems: OjSeedProblem[],
  revision: number,
  timestampMs: number,
): Promise<void> {
  for (const p of problems) {
    const [q] = await runner.query(
      `INSERT INTO questions(unique_code,pid,content,type,category,answer,subject,course,created_time,updated_time,crawl_time)
       VALUES(md5('versioned-bank:' || $1::text),$1,$2,$3,$4,'[]'::jsonb,1005,1,$5,$5,$5)
       ON CONFLICT(unique_code) DO UPDATE SET content=excluded.content,updated_time=excluded.updated_time
       WHERE questions.pid=excluded.pid AND questions.type=excluded.type
       RETURNING unique_code`,
      [p.pid, p.content, p.type, p.category, timestampMs],
    );
    if (!q) {
      throw new Error(`OJ seed PID conflict: ${p.pid}`);
    }
    const code: string = q.unique_code;
    const [last] = await runner.query(
      `SELECT coalesce(max(revision), 0)::int AS n FROM oj_problems WHERE question_code=$1`,
      [code],
    );
    if (revision <= Number(last?.n || 0)) {
      continue;
    }
    await runner.query(
      `UPDATE oj_problems SET active=false WHERE question_code=$1 AND active`,
      [code],
    );
    const [row] = await runner.query(
      `INSERT INTO oj_problems(question_code,revision,active,config,max_score)
       VALUES($1,$2,true,$3::jsonb,$4)
       RETURNING id`,
      [code, revision, JSON.stringify(p.config), p.score],
    );
    await runner.query(
      `INSERT INTO oj_test_cases(problem_id,case_index,is_public,input,expected)
       SELECT $1,c."index",c."isPublic",c.input,c.expected
       FROM jsonb_to_recordset($2::jsonb) AS c("index" int,"isPublic" boolean,input text,expected jsonb)`,
      [row.id, JSON.stringify(p.cases)],
    );
  }
}

export async function revertOjBank(
  runner: QueryRunner,
  problems: OjSeedProblem[],
  revision: number,
): Promise<void> {
  const pids = problems.map((p) => p.pid);
  const [{ count }] = await runner.query(
    `SELECT count(*)::int AS count
     FROM oj_submissions s
     JOIN oj_problems p ON p.id = s.problem_id
     JOIN questions q ON q.unique_code = p.question_code
     WHERE q.pid = ANY($1::varchar[]) AND p.revision = $2`,
    [pids, revision],
  );
  if (Number(count) > 0) {
    throw new Error('请先清理或备份引用该版本的 OJ 提交记录后再回滚。');
  }
  await runner.query(
    `DELETE FROM oj_problems p
     USING questions q
     WHERE p.question_code = q.unique_code AND q.pid = ANY($1::varchar[]) AND p.revision = $2`,
    [pids, revision],
  );
}
