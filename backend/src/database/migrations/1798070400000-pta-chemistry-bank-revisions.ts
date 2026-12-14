import { MigrationInterface, QueryRunner } from 'typeorm';
import { ptaChemistryRevisions } from '../seeds/pta-chemistry-v2611-revisions';

export class PtaChemistryBankRevisions1798070400000 implements MigrationInterface {
  name = 'PtaChemistryBankRevisions1798070400000';

  private async apply(runner: QueryRunner, revert: boolean): Promise<void> {
    for (const revision of ptaChemistryRevisions) {
      const previous = revert ? revision.after : revision.before;
      const next = revert ? revision.before : revision.after;
      // Compare jsonb in PostgreSQL so JSON object key order cannot cause drift.
      const rows: {
        matches_next: boolean;
        matches_previous: boolean;
      }[] = await runner.query(
        `SELECT (content=$2 AND options=$3::jsonb AND answer=$4::jsonb AND explanation=$5) AS matches_next,
                (content=$6 AND options=$7::jsonb AND answer=$8::jsonb AND explanation=$9) AS matches_previous
         FROM questions
         WHERE pid=$1 AND subject=$10
           AND unique_code=md5('versioned-bank:' || $1::text)
         FOR UPDATE`,
        [
          revision.pid,
          next.content,
          JSON.stringify(next.options),
          JSON.stringify(next.answer),
          next.explanation,
          previous.content,
          JSON.stringify(previous.options),
          JSON.stringify(previous.answer),
          previous.explanation,
          revision.subject,
        ],
      );
      if (rows.length !== 1)
        throw new Error(`题库修订缺少原始题目：${revision.pid}`);
      const { matches_next, matches_previous } = rows[0];
      if (matches_next) continue;
      if (!matches_previous)
        throw new Error(
          `题目内容已被另行修改，请核对后迁移：${revision.pid}`,
        );
      // Keep all identifiers, types, categories and user study records intact.
      await runner.query(
        `WITH changed AS (
           UPDATE questions
           SET content=$2,
               options=$3::jsonb,
               answer=$4::jsonb,
               explanation=$5,
               updated_time=GREATEST(updated_time + 1, $6::bigint)
           WHERE pid=$1 AND subject=$7
             AND unique_code=md5('versioned-bank:' || $1::text)
           RETURNING pid, unique_code, type, subject, course, updated_time
         )
         INSERT INTO updated_questions
           (pid, unique_code, type, subject, course, updated_time)
         SELECT pid, unique_code, type, subject, course, updated_time FROM changed`,
        [
          revision.pid,
          next.content,
          JSON.stringify(next.options),
          JSON.stringify(next.answer),
          next.explanation,
          Date.now(),
          revision.subject,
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
