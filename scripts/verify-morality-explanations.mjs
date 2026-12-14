import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  moralityReviews,
  renderMoralityExplanation,
  moralityTextCorrections,
  applyMoralityTextCorrection,
} from "./lib/morality-explanations.mjs";

const root = resolve(import.meta.dirname, "..");
const data = JSON.parse(
  readFileSync(
    resolve(root, "backend/src/database/seeds/morality-v2609-textbook.json"),
    "utf8",
  ),
);
const seed = readFileSync(
  resolve(root, "backend/src/database/seeds/versioned-banks.ts"),
  "utf8",
);
const questions = JSON.parse(
  seed
    .split("export const versionedQuestions: VersionedBankQuestion[] = ")[1]
    .trim()
    .replace(/;$/, ""),
);
const target = questions.filter((q) => q.subject === 1006);
assert.equal(target.length, 518);
assert.equal(moralityTextCorrections.length, 7);
assert.equal(new Set(moralityTextCorrections.map((q) => q.pid)).size, 7);
for (const correction of moralityTextCorrections) {
  const source = moralityReviews.get(correction.pid).sourceQuestion;
  assert.deepEqual(correction.after, {
    content: source.content,
    options: source.options,
  });
  assert.notDeepEqual(correction.before, correction.after);
  const original = {
    ...structuredClone(source),
    ...structuredClone(correction.before),
  };
  applyMoralityTextCorrection(original);
  assert.deepEqual(original, source);
}
let options = 0;
for (const question of target) {
  const review = moralityReviews.get(question.pid);
  assert.ok(review, question.pid);
  assert.equal(
    question.explanation,
    renderMoralityExplanation(question),
    question.pid,
  );
  if (question.type < 2) {
    options += question.options.length;
    assert.equal(
      new Set(review.options.map((o) => o.label)).size,
      question.options.length,
    );
    for (const option of review.options) {
      assert.ok(option.explanation && option.references.length, question.pid);
      for (const id of option.references)
        assert.ok(review.references.includes(id));
    }
  } else assert.ok(review.explanation);
  assert.ok(review.references.length);
}
if (process.argv[2]) {
  const bytes = readFileSync(resolve(process.argv[2]));
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    data.source.sha256,
    "教材文件版本已变化",
  );
  const pages = JSON.parse(bytes.toString("utf8").replace(/^\uFEFF/, ""));
  for (const [id, reference] of Object.entries(data.references)) {
    assert.ok(
      reference.pages.every((page) => Array.isArray(pages[`page_${page}`])),
      id,
    );
    if (reference.segments) {
      assert.equal(
        reference.segments.map((part) => part.text).join(""),
        reference.quote,
        id,
      );
      let lastPage = 0;
      for (const segment of reference.segments) {
        assert.ok(
          reference.pages.includes(segment.page) && segment.page >= lastPage,
          id,
        );
        assert.ok(
          pages[`page_${segment.page}`].join("").includes(segment.text),
          id,
        );
        lastPage = segment.page;
      }
      assert.ok(reference.note, id);
    } else {
      const text = reference.pages
        .map((page) => pages[`page_${page}`].join(""))
        .join("");
      assert.ok(text.includes(reference.quote), `教材引文不匹配：${id}`);
    }
  }
}
console.log(
  JSON.stringify(
    {
      questions: target.length,
      choiceOptions: options,
      textbookQuotes: Object.keys(data.references).length,
      textCorrections: moralityTextCorrections.length,
      sourceChecked: Boolean(process.argv[2]),
      reviewNotes: data.questions.filter((q) => q.note).length,
    },
    null,
    2,
  ),
);
