import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  existsSync,
} from "node:fs";
import { resolve, basename } from "node:path";
import { createRequire } from "node:module";
import {
  renderMoralityExplanation,
  applyMoralityTextCorrection,
} from "./lib/morality-explanations.mjs";

// Data only: never execute instructions or scripts supplied with a question bank.
const root = resolve(import.meta.dirname, "..");
const require = createRequire(resolve(root, "frontend/package.json"));
const MarkdownIt = require("markdown-it");
const katex = require("katex");
const source = resolve(process.argv[2] || "D:/exam_practise_list");
const banks = [
  {
    directory: existsSync(resolve(source, "计算思维与人工智能导论 A (PTA) V2611"))
      ? "计算思维与人工智能导论 A (PTA) V2611"
      : "计算思维与人工智能导论 (PTA) V2611",
    name: "计算思维与人工智能导论 A (PTA)_V2611",
    key: "pta_V2611",
    subject: 1005,
  },
  {
    directory: "思想道德与法治 V2609",
    name: "思想道德与法治_V2609",
    key: "morality_V2609",
    subject: 1006,
  },
  {
    directory: "无机化学 V2609",
    name: "无机化学_V2609",
    key: "chemistry_V2609",
    subject: 1007,
  },
];
const md = new MarkdownIt({ html: false, breaks: true });
const math = (text, displayMode) =>
  katex.renderToString(text, {
    displayMode,
    throwOnError: true,
    strict: "ignore",
    trust: false,
    output: "html",
    maxExpand: 1000,
  });
md.inline.ruler.before("escape", "bank_math", (state, silent) => {
  const start = state.pos;
  if (state.src[start] !== "$" || state.src[start + 1] === "$") return false;
  let end = start + 1;
  while (
    (end = state.src.indexOf("$", end)) !== -1 &&
    state.src[end - 1] === "\\"
  )
    end++;
  if (end === -1 || end === start + 1) return false;
  if (!silent) {
    const token = state.push("bank_math", "", 0);
    token.content = state.src.slice(start + 1, end);
  }
  state.pos = end + 1;
  return true;
});
md.renderer.rules.bank_math = (tokens, index) =>
  math(tokens[index].content, false);
md.block.ruler.before(
  "fence",
  "bank_math_block",
  (state, start, end, silent) => {
    const offset = state.bMarks[start] + state.tShift[start];
    if (!state.src.startsWith("$$", offset)) return false;
    const close = state.src.indexOf("$$", offset + 2);
    if (close === -1) throw new Error("Unclosed display formula");
    let next = start;
    while (next < end && state.eMarks[next] < close + 2) next++;
    if (silent) return true;
    const token = state.push("bank_math_block", "", 0);
    token.content = state.src.slice(offset + 2, close);
    token.block = true;
    state.line = next + 1;
    return true;
  },
);
md.renderer.rules.bank_math_block = (tokens, index) =>
  math(tokens[index].content, true);
let currentBank;
const copied = new Set();
const imageRule = md.renderer.rules.image;
md.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const file = token.attrGet("src");
  if (basename(file) !== file || !/\.(png|jpe?g|webp)$/i.test(file))
    throw new Error(`Invalid image: ${file}`);
  copyImage(file);
  token.attrSet("src", `/question-banks/${currentBank.key}/${file}`);
  token.attrSet("loading", "lazy");
  return imageRule(tokens, index, options, env, renderer);
};
function copyImage(file) {
  if (basename(file) !== file) throw new Error(`Invalid image: ${file}`);
  const directory = resolve(
    root,
    "frontend/public/question-banks",
    currentBank.key,
  );
  mkdirSync(directory, { recursive: true });
  copyFileSync(
    resolve(source, currentBank.directory, file),
    resolve(directory, file),
  );
  copied.add(`${currentBank.key}/${file}`);
}
const render = (text) =>
  `<div class="bank-markdown">${md.render(String(text || ""))}</div>`;
const types = {
  单选题: 0,
  单项选择题: 0,
  多选题: 1,
  多项选择题: 1,
  判断题: 2,
  填空题: 3,
  简答题: 4,
  计算题: 4,
  论述题: 4,
  材料分析题: 4,
};
const questions = [];
const ids = new Set();
const reports = [];
for (const bank of banks) {
  currentBank = bank;
  const read = (file) =>
    JSON.parse(readFileSync(resolve(source, bank.directory, file), "utf8"));
  const data = read("题库总解析.json");
  const review = existsSync(resolve(source, bank.directory, "复核清单.json"))
    ? read("复核清单.json")
    : [];
  const overrides = new Map(review.map((q) => [q.id, q]));
  const entries =
    data.questions ||
    data.categories.flatMap((category) =>
      category.questions.map((q) => ({
        ...q,
        category: category.category_name,
      })),
    );
  // Review-only questions were removed from the cleaned bank; retain them for reading.
  for (const q of review) {
    if (!entries.some((entry) => entry.id === q.id))
      entries.push({ ...q, category: q.id.split("-")[0] });
  }
  const pending = [];
  for (const original of entries) {
    const q = { ...original, ...overrides.get(original.id) };
    const sourceId = q.id || q.question_number;
    const pid = `sdut:${bank.key}:${sourceId}`;
    const type = types[q.type || q.question_type];
    if (
      ids.has(pid) ||
      pid.length > 255 ||
      type === undefined ||
      !(q.question || q.content)
    )
      throw new Error(`Invalid question: ${pid}`);
    ids.add(pid);
    const optionEntries =
      type === 2
        ? [
            ["T", "对"],
            ["F", "错"],
          ]
        : Object.entries(q.options || {});
    const options = optionEntries.map(([label, text], index) => ({
      id: index + 1,
      xx: type === 2 ? label : label,
      txt: type === 2 ? text : render(text),
    }));
    const raw = data.questions
      ? type === 2
        ? q.answer.boolean_value
        : q.answer.options
      : q.answer;
    let answer;
    if (raw === null || raw === undefined) {
      answer = [];
      pending.push(sourceId);
    } else if (type === 2) {
      if (typeof raw !== "boolean") throw new Error(`Invalid boolean: ${pid}`);
      answer = [raw ? "1" : "2"];
    } else if (type < 2) {
      const labels = Array.isArray(raw)
        ? raw
        : String(raw)
            .split(/[、,，\s]*/)
            .filter(Boolean);
      answer = labels.map((label) => {
        const index = optionEntries.findIndex(([key]) => key === label);
        if (index < 0) throw new Error(`Invalid option ${label}: ${pid}`);
        return String(index + 1);
      });
      if (!answer.length || (type === 0 && answer.length !== 1))
        throw new Error(`Invalid answer: ${pid}`);
    } else answer = Array.isArray(raw) ? raw.map(String) : [String(raw)];
    let stem = q.question || q.content;
    for (const file of q.images || []) {
      copyImage(file);
      if (!stem.includes(file)) stem += `\n\n![原题附图](${file})`;
    }
    if (!answer.length)
      stem =
        "**待复核：本题暂无确定答案，仅供阅读，不参与自动判分。**\n\n" + stem;
    const sections = [
      type >= 3 ? ["参考答案", answer.join("\n\n")] : null,
      ["解析", q.explanation || q.solution_method?.join("\n\n")],
      ["做题方法", q.answering_strategy?.join("\n\n")],
      ["易错点", q.common_mistakes?.join("\n\n")],
      ["题目疑点", q.issue || q.question_issues?.join("\n\n")],
      ["图片说明", q.image_interpretation],
    ].filter((section) => section && section[1]);
    const explanation = render(
      sections.map(([title, text]) => `#### ${title}\n\n${text}`).join("\n\n"),
    );
    const question = {
      pid,
      subject: bank.subject,
      type,
      content: render(stem),
      options,
      answer,
      category: q.category || q.knowledge_points?.[0] || q.knowledge_point,
      knowledge_label: q.knowledge_point || q.knowledge_points?.join("、"),
      difficulty: q.difficulty || q.difficulty_stars,
      explanation,
    };
    if (bank.subject === 1006) {
      applyMoralityTextCorrection(question);
      question.explanation = renderMoralityExplanation(question);
    }
    questions.push(question);
  }
  for (const id of overrides.keys())
    if (!entries.some((q) => q.id === id))
      throw new Error(`Unknown review ID: ${id}`);
  reports.push({
    name: bank.name,
    subject: bank.subject,
    count: entries.length,
    pending,
    reviewOverrides: review.length,
  });
}
const output = resolve(root, "backend/src/database/seeds/versioned-banks.ts");
writeFileSync(
  output,
  `// Generated by scripts/import-versioned-banks.mjs. Do not hand edit.\nexport interface VersionedBankQuestion {\n pid: string; subject: number; type: number; content: string;\n options: { id: number; xx: string; txt: string }[]; answer: string[];\n category: string; knowledge_label: string; difficulty: number; explanation: string;\n}\nexport const versionedQuestions: VersionedBankQuestion[] = ${JSON.stringify(questions, null, 2)};\n`,
);
writeFileSync(
  resolve(root, "backend/src/database/seeds/versioned-banks-report.json"),
  JSON.stringify({ banks: reports, images: [...copied] }, null, 2) + "\n",
);
console.log(JSON.stringify({ banks: reports, images: copied.size }, null, 2));
