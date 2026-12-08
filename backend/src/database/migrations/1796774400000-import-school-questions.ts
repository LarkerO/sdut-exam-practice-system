import { MigrationInterface, QueryRunner } from 'typeorm';
import { schoolQuestions, schoolSubjects } from '../seeds/school-questions';

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]!,
  );
const paragraph = (value: string) =>
  `<p>${escapeHtml(value).replace(/\n/g, '<br>')}</p>`;

export class ImportSchoolQuestions1796774400000 implements MigrationInterface {
  name = 'ImportSchoolQuestions1796774400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "questions" ADD COLUMN "category" text, ADD COLUMN "explanation" text, ADD COLUMN "solution_code" text',
    );
    const types = { single: 0, multiple: 1, judge: 2, fill: 3, code: 4 };
    const timestamp = 1796774400000;
    for (const question of schoolQuestions) {
      const type = types[question.type];
      const code = `sdut:${question.id}`;
      const options = (question.options || []).map((text, index) => ({
        id: index + 1,
        xx: String.fromCharCode(65 + index),
        txt: type === 2 ? (index === 0 ? '对' : '错') : escapeHtml(text),
      }));
      const rawAnswer = question.answer;
      const answer =
        type <= 2
          ? (Array.isArray(rawAnswer) ? rawAnswer : [rawAnswer]).map((index) =>
              String(Number(index) + 1),
            )
          : Array.isArray(rawAnswer)
            ? rawAnswer.map(String)
            : rawAnswer === undefined
              ? []
              : [String(rawAnswer)];
      let content = paragraph(question.stem);
      for (const [field, label] of [
        ['inputFormat', '输入格式'],
        ['outputFormat', '输出格式'],
        ['sampleInput', '输入样例'],
        ['sampleOutput', '输出样例'],
      ] as const) {
        if (question[field])
          content += `<h4>${label}</h4><pre>${escapeHtml(question[field])}</pre>`;
      }
      await queryRunner.query(
        `INSERT INTO "questions" ("unique_code", "pid", "content", "type", "options", "sub_options", "answer", "subject", "course", "created_time", "updated_time", "crawl_time", "category", "explanation", "solution_code") VALUES ($1,$1,$2,$3,$4::jsonb,NULL,$5::jsonb,$6,1,$7,$7,$7,$8,$9,$10) ON CONFLICT ("unique_code") DO NOTHING`,
        [
          code,
          content,
          type,
          JSON.stringify(options),
          JSON.stringify(answer),
          1001 + schoolSubjects.indexOf(question.subject),
          timestamp,
          question.category,
          question.explanation || null,
          question.solutionCode || null,
        ],
      );
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'DELETE FROM "questions" WHERE "unique_code" = ANY($1::varchar[])',
      [schoolQuestions.map((question) => `sdut:${question.id}`)],
    );
    await queryRunner.query(
      'ALTER TABLE "questions" DROP COLUMN "category", DROP COLUMN "explanation", DROP COLUMN "solution_code"',
    );
  }
}
