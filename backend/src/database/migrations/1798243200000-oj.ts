import { MigrationInterface, QueryRunner } from 'typeorm';

export class Oj1798243200000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`
 CREATE TABLE oj_problems (
   id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
   question_code varchar(36) NOT NULL REFERENCES questions(unique_code),
   revision integer NOT NULL CHECK (revision > 0),
   active boolean NOT NULL DEFAULT false,
   config jsonb NOT NULL CHECK (config ? 'language' AND config->>'language' IN ('mysql','python')),
   max_score integer NOT NULL CHECK(max_score > 0),
   UNIQUE(question_code,revision)
 );
 CREATE UNIQUE INDEX oj_active ON oj_problems(question_code) WHERE active;
 CREATE TABLE oj_test_cases (
   problem_id uuid NOT NULL REFERENCES oj_problems(id) ON DELETE CASCADE,
   case_index integer NOT NULL CHECK(case_index > 0),
   is_public boolean NOT NULL,
   input text NOT NULL,
   expected jsonb NOT NULL,
   PRIMARY KEY(problem_id,case_index)
 );
 CREATE TABLE oj_submissions (
   id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
   user_id uuid NOT NULL REFERENCES users(uuid) ON DELETE CASCADE,
   problem_id uuid NOT NULL REFERENCES oj_problems(id),
   request_id uuid NOT NULL,
   mode text NOT NULL CHECK(mode IN ('run','submit')),
   source_code text NOT NULL CHECK (octet_length(source_code) BETWEEN 1 AND 65536),
   study_revision text NOT NULL,
   status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','running','finished','failed','cancelled')),
   worker_id text,
   lease_token uuid,
   lease_expires_at timestamptz,
   retry_count integer NOT NULL DEFAULT 0 CHECK(retry_count BETWEEN 0 AND 2),
   created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
   started_at timestamptz,
   finished_at timestamptz,
   verdict text CHECK(verdict IN ('AC','WA','PE','CE','RE','TLE','MLE','OLE','SE')),
   score integer,
   results jsonb,
   sync_pending boolean NOT NULL DEFAULT false,
   UNIQUE(user_id,request_id),
   CHECK ((status='running') = (lease_token IS NOT NULL AND worker_id IS NOT NULL AND lease_expires_at IS NOT NULL))
 );
 CREATE INDEX oj_queue ON oj_submissions(created_at,id) WHERE status='pending';
 CREATE INDEX oj_expired ON oj_submissions(lease_expires_at) WHERE status='running';
 CREATE INDEX oj_history ON oj_submissions(user_id,created_at DESC);
 CREATE INDEX oj_sync ON oj_submissions(finished_at) WHERE sync_pending;
 `);
  }
  async down(runner: QueryRunner) {
    const [row] = await runner.query(
      'SELECT EXISTS(SELECT 1 FROM oj_problems) AS has_data',
    );
    if (row.has_data) throw new Error('请先导出并清理判题数据，再回滚 OJ 迁移');
    await runner.query('DROP TABLE oj_submissions, oj_test_cases, oj_problems');
  }
}
