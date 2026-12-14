import { MigrationInterface, QueryRunner } from 'typeorm';
import { moralityExplanationRevisions } from '../seeds/morality-v2609-revision';

interface StoredExplanation {
  explanation: string | null;
}

export class MoralityTextbookExplanations1797897600000 implements MigrationInterface {
  name = 'MoralityTextbookExplanations1797897600000';

  private async apply(runner: QueryRunner, revert: boolean): Promise<void> {
    for (const revision of moralityExplanationRevisions) {
      const previous = revert ? revision.after : revision.before;
      const next = revert ? revision.before : revision.after;
      const rows: StoredExplanation[] = await runner.query(
        `SELECT explanation FROM questions
         WHERE pid=$1 AND subject=1006
           AND unique_code=md5('versioned-bank:' || $1::text)
         FOR UPDATE`,
        [revision.pid],
      );
      if (rows.length !== 1)
        throw new Error(`教材解析迁移缺少原始题目：${revision.pid}`);
      if (rows[0].explanation === next) continue;
      if (rows[0].explanation !== previous)
        throw new Error(`解析已被另行修改，请核对后迁移：${revision.pid}`);
      // Keep all identifiers, answers, statistics and study records intact.
      await runner.query(
        `WITH changed AS (
           UPDATE questions SET explanation=$2,
             updated_time=GREATEST(updated_time + 1, $3::bigint)
           WHERE pid=$1 AND subject=1006
             AND unique_code=md5('versioned-bank:' || $1::text)
           RETURNING pid, unique_code, type, subject, course, updated_time
         )
         INSERT INTO updated_questions
           (pid, unique_code, type, subject, course, updated_time)
         SELECT pid, unique_code, type, subject, course, updated_time FROM changed`,
        [revision.pid, next, Date.now()],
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
