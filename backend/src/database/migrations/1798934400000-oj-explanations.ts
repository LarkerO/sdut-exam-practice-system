import type { MigrationInterface, QueryRunner } from 'typeorm';
import { ojExplanations } from '../seeds/oj-explanations';

const source = `jsonb_to_recordset($1::jsonb) AS s(
  pid text, explanation text, method text, pitfall text, solution_code text
)`;

export class OjExplanations1798934400000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query(
      `UPDATE questions q
       SET explanation=s.explanation, method=s.method, pitfall=s.pitfall,
           solution_code=s.solution_code, updated_time=$2
       FROM ${source}
       WHERE q.subject=1005 AND q.pid=s.pid
         AND q.unique_code=md5('versioned-bank:' || s.pid)
         AND q.explanation IS NULL AND q.method IS NULL
         AND q.pitfall IS NULL AND q.solution_code IS NULL`,
      [JSON.stringify(ojExplanations), Date.now()],
    );
  }

  async down(runner: QueryRunner) {
    await runner.query(
      `UPDATE questions q
       SET explanation=NULL, method=NULL, pitfall=NULL,
           solution_code=NULL, updated_time=$2
       FROM ${source}
       WHERE q.subject=1005 AND q.pid=s.pid
         AND q.unique_code=md5('versioned-bank:' || s.pid)
         AND q.explanation=s.explanation AND q.method=s.method
         AND q.pitfall=s.pitfall AND q.solution_code=s.solution_code`,
      [JSON.stringify(ojExplanations), Date.now()],
    );
  }
}
