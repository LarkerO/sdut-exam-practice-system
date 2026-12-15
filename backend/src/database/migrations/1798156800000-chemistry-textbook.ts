import { MigrationInterface, QueryRunner } from 'typeorm';
import {
  chemistryReviews,
  textbookQuotes,
} from '../seeds/chemistry-v2609-textbook';
import {
  versionedQuestions,
  VersionedBankQuestion,
} from '../seeds/versioned-banks';

function revise(question: VersionedBankQuestion) {
  const review = chemistryReviews[question.pid];
  if (!review) throw new Error(`缺少无机化学教材复核记录：${question.pid}`);
  const answer = review.answer ?? question.answer;
  const options = question.options.map((option, index) =>
    review.options
      ? {
          ...option,
          txt: `<div class="bank-markdown"><p>${review.options[index]}</p>\n</div>`,
        }
      : option,
  );
  const referenceAnswer = options.length
    ? ''
    : `<h4>参考答案</h4><p>${answer.join('、')}</p>`;
  let body = review.reasoning
    ? `<div class="bank-markdown">${referenceAnswer}<h4>解析</h4><p>${review.reasoning}</p>`
    : question.explanation.replace(/<\/div>\s*$/, '');
  if (review.textEdits) {
    const heading = '<h4>解析</h4>';
    const [prefix, original] = body.split(heading);
    if (!original) throw new Error(`缺少解析：${question.pid}`);
    const edited =
      typeof review.textEdits === 'string'
        ? `<p>${review.textEdits}</p>`
        : review.textEdits.reduce((html, [from, to]) => {
            if (html.split(from).length !== 2)
              throw new Error(`解析原文不匹配：${question.pid}`);
            return html.replace(from, to);
          }, original);
    body = prefix + heading + edited;
  }
  const references = review.references
    .map((line) => `<li>${line}</li>`)
    .join('');
  const quote = review.quote && textbookQuotes[review.quote];
  const excerpt = quote
    ? `<blockquote><p>“${quote.text}”</p><p>—— 教材原文，第${quote.page}页</p></blockquote>`
    : '';
  const explanation = `${body}${excerpt}<h4>知识点与教材出处</h4><p>《无机及分析化学》（第三版，浙江大学编）</p><ul>${references}</ul></div>`;
  return {
    content: review.content ?? question.content,
    options,
    answer,
    explanation,
  };
}

export class ChemistryTextbook1798156800000 implements MigrationInterface {
  name = 'ChemistryTextbook1798156800000';

  private async apply(runner: QueryRunner, revert: boolean): Promise<void> {
    const questions = versionedQuestions.filter((q) => q.subject === 1007);
    if (questions.length !== Object.keys(chemistryReviews).length)
      throw new Error('无机化学 V2609 题数与教材复核记录不一致');
    for (const question of questions) {
      const revised = revise(question);
      const previous = revert ? revised : question;
      const next = revert ? question : revised;
      const snapshot = (q: typeof revised) => [
        q.content,
        JSON.stringify(q.options),
        JSON.stringify(q.answer),
        q.explanation,
      ];
      const rows = await runner.query(
        `SELECT (content=$2 AND options=$3::jsonb AND answer=$4::jsonb AND explanation=$5) AS current,
                (content=$6 AND options=$7::jsonb AND answer=$8::jsonb AND explanation=$9) AS expected
         FROM questions WHERE pid=$1 AND subject=1007
           AND unique_code=md5('versioned-bank:' || $1::text) FOR UPDATE`,
        [question.pid, ...snapshot(next), ...snapshot(previous)],
      );
      if (rows.length === 1 && rows[0].current) continue;
      if (rows.length !== 1 || !rows[0].expected)
        throw new Error(`原题缺失或已另行修改，请核对：${question.pid}`);
      await runner.query(
        `WITH changed AS (
          UPDATE questions SET content=$2, options=$3::jsonb, answer=$4::jsonb,
            explanation=$5, updated_time=GREATEST(updated_time+1,$6::bigint)
          WHERE pid=$1 AND subject=1007 AND unique_code=md5('versioned-bank:' || $1::text)
          RETURNING pid, unique_code, type, subject, course, updated_time
        )
        INSERT INTO updated_questions (pid, unique_code, type, subject, course, updated_time)
        SELECT * FROM changed`,
        [question.pid, ...snapshot(next), Date.now()],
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
