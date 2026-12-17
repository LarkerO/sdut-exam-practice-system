import { MigrationInterface, QueryRunner } from 'typeorm';
import { calculusQuestions } from '../seeds/calculus-a1-v2409';

export class ImportCalculus1798675200000 implements MigrationInterface {
  name = 'ImportCalculus1798675200000';

  async up(runner: QueryRunner): Promise<void> {
    for (const q of calculusQuestions) {
      await runner.query(
        `INSERT INTO questions (unique_code, pid, content, type, options, answer, subject, course, created_time, updated_time, crawl_time, category, knowledge_label, difficulty, explanation)
         VALUES (md5('versioned-bank:' || $1::text),$1,$2,$3,$4::jsonb,$5::jsonb,$6,1,$7,$7,$7,$8,$9,$10,$11)
         ON CONFLICT (unique_code) DO NOTHING`,
        [
          q.pid,
          q.content,
          q.type,
          JSON.stringify(q.options),
          JSON.stringify(q.answer),
          q.subject,
          1798675200000,
          q.category,
          q.knowledge_label,
          q.difficulty,
          q.explanation,
        ],
      );
    }
  }

  async down(runner: QueryRunner): Promise<void> {
    // Keep study records from becoming orphaned on rollback.
    const pids = calculusQuestions.map((q) => q.pid);
    for (const table of [
      'done_questions',
      'star_questions',
      'practice_attempts',
      'memory_states',
    ]) {
      const [{ count }] = await runner.query(
        `SELECT count(*) FROM ${table} WHERE pid = ANY($1::varchar[])`,
        [pids],
      );
      if (Number(count))
        throw new Error(
          'Export and clear study records for Calculus A I before rollback',
        );
    }
    const [{ count }] = await runner.query(
      `SELECT count(*) FROM memory_attempts WHERE data->>'pid' = ANY($1::varchar[])`,
      [pids],
    );
    if (Number(count))
      throw new Error(
        'Export and clear memory attempts for Calculus A I before rollback',
      );
    await runner.query(
      `DELETE FROM questions WHERE subject = 1009 AND pid = ANY($1::varchar[]) AND unique_code = md5('versioned-bank:' || pid)`,
      [pids],
    );
  }
}
