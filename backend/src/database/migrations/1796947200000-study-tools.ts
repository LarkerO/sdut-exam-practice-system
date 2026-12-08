import { MigrationInterface, QueryRunner } from 'typeorm';
import { schoolQuestions } from '../seeds/school-questions';

export class StudyTools1796947200000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      `ALTER TABLE questions ADD COLUMN method text, ADD COLUMN pitfall text, ADD COLUMN knowledge_label text, ADD COLUMN difficulty integer`,
    );
    for (const question of schoolQuestions) {
      await runner.query(
        `UPDATE questions SET method=$1, pitfall=$2, knowledge_label=$3, difficulty=$4 WHERE unique_code=$5`,
        [
          question.method,
          question.pitfall,
          question.knowledge_label,
          question.difficulty,
          `sdut:${question.id}`,
        ],
      );
    }
    await runner.query(
      `CREATE TABLE recitation_annotations ("user" varchar(36) NOT NULL, id uuid NOT NULL, data jsonb NOT NULL, updated_at bigint NOT NULL, PRIMARY KEY ("user", id))`,
    );
  }
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE recitation_annotations');
    await runner.query(
      'ALTER TABLE questions DROP COLUMN method, DROP COLUMN pitfall, DROP COLUMN knowledge_label, DROP COLUMN difficulty',
    );
  }
}
