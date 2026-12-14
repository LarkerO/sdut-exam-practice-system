import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const require = createRequire(resolve(root, "frontend/package.json"));
const MarkdownIt = require("markdown-it");
const md = new MarkdownIt({ html: false, breaks: true });
const data = JSON.parse(
  readFileSync(
    resolve(root, "backend/src/database/seeds/morality-v2609-textbook.json"),
    "utf8",
  ),
);
export const moralityReviews = new Map(data.questions.map((q) => [q.pid, q]));
export const moralityTextCorrections = data.textCorrections || [];
if (moralityReviews.size !== 518 || data.questions.length !== 518)
  throw new Error("思想道德与法治教材解析必须完整覆盖518题");

export function applyMoralityTextCorrection(question) {
  const correction = moralityTextCorrections.find(
    (q) => q.pid === question.pid,
  );
  if (!correction) return;
  for (const key of ["content", "options"]) {
    const current = JSON.stringify(question[key]);
    if (current === JSON.stringify(correction.after[key])) continue;
    if (current !== JSON.stringify(correction.before[key]))
      throw new Error(`题目${key}已变化，请重新核对文字修订：${question.pid}`);
    question[key] = structuredClone(correction.after[key]);
  }
}

const pageLabel = (pages) =>
  pages.length === 1 ? `第${pages[0]}页` : `第${pages[0]}—${pages.at(-1)}页`;

export function moralityMarkdown(question) {
  const review = moralityReviews.get(question.pid);
  if (!review) throw new Error(`缺少教材解析：${question.pid}`);
  for (const key of [
    "pid",
    "subject",
    "type",
    "content",
    "options",
    "answer",
  ]) {
    if (
      JSON.stringify(question[key]) !==
      JSON.stringify(review.sourceQuestion[key])
    )
      throw new Error(`题目${key}已变化，请重新核对教材解析：${question.pid}`);
  }
  const labels = question.options
    .filter((o) => question.answer.includes(String(o.id)))
    .map((o) => o.xx);
  const answer =
    question.type === 2
      ? question.answer[0] === "1"
        ? "正确"
        : "错误"
      : labels.join("、");
  const sections = [question.type >= 3 ? "#### 参考作答" : "#### 解析"];
  if (question.type < 3)
    sections.push(
      `题库答案：${answer || "待复核，暂无确定答案"}。${review.requiresReview ? "请同时阅读下方的核对说明。" : ""}`,
    );
  if (review.note) sections.push(`**依据说明：** ${review.note}`);
  const references = review.references.map((id) => {
    const reference = data.references[id];
    if (!reference || !reference.quote || !reference.pages.length)
      throw new Error(`无效教材引用：${question.pid}/${id}`);
    return reference;
  });
  if (question.type < 2) {
    if (review.options.length !== question.options.length)
      throw new Error(`选项解析不完整：${question.pid}`);
    for (const option of review.options) {
      if (!question.options.some((o) => o.xx === option.label))
        throw new Error(`未知选项：${question.pid}/${option.label}`);
      const referenceLabels = option.references
        .map((id) => {
          const index = review.references.indexOf(id);
          if (index < 0)
            throw new Error(`选项引用未核对：${question.pid}/${option.label}`);
          return `${index + 1}（${pageLabel(references[index].pages)}）`;
        })
        .join("、");
      if (!referenceLabels)
        throw new Error(`选项缺少教材参照：${question.pid}/${option.label}`);
      sections.push(
        `**${option.label}：** ${option.explanation}\n\n教材参照：依据${referenceLabels}。`,
      );
    }
  } else {
    sections.push(review.explanation);
  }
  sections.push("#### 教材原句与页码");
  references.forEach((reference, index) => {
    sections.push(
      `**依据${index + 1} · ${data.source.title}${pageLabel(reference.pages)}**\n\n> ${reference.quote}`,
    );
    if (reference.note) sections.push(`转录说明：${reference.note}`);
  });
  return sections.join("\n\n");
}

export const renderMoralityExplanation = (question) =>
  `<div class="bank-markdown">${md.render(moralityMarkdown(question))}</div>`;
