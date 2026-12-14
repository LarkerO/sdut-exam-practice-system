import { MigrationInterface, QueryRunner } from 'typeorm';
import { moralityTextCorrections } from '../seeds/morality-v2609-text-corrections';

export class MoralityQuestionTextCleanup1797984000000 implements MigrationInterface {
  name = 'MoralityQuestionTextCleanup1797984000000';

  private async apply(runner: QueryRunner, revert: boolean): Promise<void> {
    for (const correction of moralityTextCorrections) {
      const previous = revert ? correction.after : correction.before;
      const next = revert ? correction.before : correction.after;
      // Compare jsonb in PostgreSQL so JSON object key order cannot cause drift.
      const rows: {
        matches_next: boolean;
        matches_previous: boolean;
      }[] = await runner.query(
        `SELECT (content=$2 AND options=$3::jsonb) AS matches_next,
                (content=$4 AND options=$5::jsonb) AS matches_previous
         FROM questions WHERE pid=$1 AND subject=1006
           AND unique_code=md5('versioned-bank:' || $1::text) FOR UPDATE`,
        [
          correction.pid,
          next.content,
          JSON.stringify(next.options),
          previous.content,
          JSON.stringify(previous.options),
        ],
      );
      if (rows.length !== 1)
        throw new Error(`文字修订缺少原始题目：${correction.pid}`);
      const { matches_next, matches_previous } = rows[0];
      if (matches_next) continue;
      if (!matches_previous)
        throw new Error(
          `题干或选项已被另行修改，请核对后迁移：${correction.pid}`,
        );
      await runner.query(
        `WITH changed AS (
           UPDATE questions SET content=$2, options=$3::jsonb,
             updated_time=GREATEST(updated_time + 1, $4::bigint)
           WHERE pid=$1 AND subject=1006
             AND unique_code=md5('versioned-bank:' || $1::text)
           RETURNING pid, unique_code, type, subject, course, updated_time
         )
         INSERT INTO updated_questions
           (pid, unique_code, type, subject, course, updated_time)
         SELECT pid, unique_code, type, subject, course, updated_time FROM changed`,
        [
          correction.pid,
          next.content,
          JSON.stringify(next.options),
          Date.now(),
        ],
      );
    }
  }

  async up(runner: QueryRunner): Promise<void> {
    await this.apply(runner, false);
  }

  async down(runner: QueryRunner): Promise<void> {
    await this.apply(runner, true);
  }
}
