import { MigrationInterface, QueryRunner } from 'typeorm';

export class OjExam1798329600000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(`
      ALTER TABLE oj_submissions
        ADD COLUMN IF NOT EXISTS exam_session_id uuid;
      CREATE INDEX IF NOT EXISTS oj_exam_session
        ON oj_submissions(user_id, exam_session_id, problem_id)
        WHERE exam_session_id IS NOT NULL;
    `);
  }

  async down(runner: QueryRunner) {
    await runner.query(`
      DROP INDEX IF EXISTS oj_exam_session;
      ALTER TABLE oj_submissions
        DROP COLUMN IF EXISTS exam_session_id;
    `);
  }
}
