import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const require = createRequire(
  new URL("../frontend/package.json", import.meta.url),
);
const md = new (require("markdown-it"))({ html: false, breaks: true });
const katex = require("katex");

// Only tied rows may move. Use the reference result to define the ordered groups.
function sqlOrder(config, keys, label) {
  const ignore = config.ignoreResultSetOrder;
  assert.equal(typeof ignore, "boolean", label);
  if (ignore) return { mode: "unordered" };
  if (["10-45", "10-46", "10-47", "10-48"].includes(label)) {
    assert(keys.length > 0, label);
    return { mode: "grouped", keys };
  }
  return { mode: "strict" };
}
export function readBank(root) {
  const read = (...parts) =>
    readFileSync(resolve(root, ...parts), "utf8").replaceAll("\r\n", "\n");
  const { problems } = JSON.parse(read("manifest.json"));
  const seen = new Set();
  const source = JSON.parse(read("source.json"));
  assert.equal(problems.length, 73);
  return problems.map(({ label, id, path }) => {
    const py = /^7-([1-9]|1\d|2[0-3])$/.test(label);
    assert(py || /^10-([1-9]|[1-4]\d|50)$/.test(label));
    const language = py ? "python" : "mysql";
    assert.equal(path, language + "/" + label);
    assert(!seen.has(label));
    seen.add(label);
    const p = JSON.parse(read(path, "problem.json"));
    const c = p.sourceConfig;
    assert(
      p.label === label &&
        p.language === language &&
        p.id === id &&
        source[label].id === id,
    );
    const raw = source[label].problemConfig;
    assert.deepEqual(
      c,
      py ? raw.programmingProblemConfig : raw.sqlProgrammingProblemConfig,
    );
    const limits = {
      timeMs: 1000,
      memoryMb: 128,
      codeBytes: c.codeSizeLimit * 1024,
    };
    assert(
      Number.isInteger(limits.codeBytes) &&
        limits.codeBytes > 0 &&
        limits.codeBytes <= 65536,
    );
    const config = py
      ? { ...limits, language, kind: "standard_io" }
      : {
          ...limits,
          language,
          kind: c.sqlProblemType === "QUERY" ? "query" : "modify",
          schema: read(path, "schema.sql"),
          table: p.table,
          permissions: c.permissions,
          resultTableDefinition: c.resultTableDefinition,
          ignoreResultSetOrder: c.ignoreResultSetOrder,
          order: sqlOrder(c, p.orderKeys, label),
        };
    const cases = p.cases.map(({ index, isPublic }, i) => {
      assert(index === i + 1 && typeof isPublic === "boolean");
      const stem = String(index).padStart(2, "0");
      const input = read(path, "cases", stem + (py ? ".in" : ".sql"));
      const expected = py
        ? read(path, "cases", stem + ".out")
        : JSON.parse(read(path, "cases", stem + ".json"));
      if (!py) {
        assert(
          expected.columns.length &&
            expected.rows.every((r) => r.length === expected.columns.length),
        );
        for (const k of config.order.keys ?? [])
          assert(expected.columns.includes(k));
      }
      return { index, isPublic, input, expected };
    });
    assert(cases.some((c) => c.isPublic) && cases.some((c) => !c.isPublic));
    const content = md
      .render(read(path, "content.md").replaceAll("<br>", "\n"))
      .replace(/\$([^$\n]+)\$/g, (_, s) =>
        katex.renderToString(s, { trust: false, output: "html" }),
      );
    return {
      pid: "sdut:pta_V2611:" + label,
      content: '<div class="bank-markdown">' + content + "</div>",
      type: py ? 10 : 11,
      config,
      cases,
      score: p.score,
    };
  });
}

// Import a new immutable revision. Never overwrite data belonging to a submission.
export async function importBank(manager, bank, revision, options = {}) {
  assert(Number.isSafeInteger(revision) && revision > 0);
  const only = options.only ? new Set(options.only) : null;
  const targets = only
    ? bank.filter((p) => only.has(p.config.language))
    : bank;
  for (const p of targets) {
    const [q] = await manager.query(
      `INSERT INTO questions(unique_code,pid,content,type,category,answer,subject,course,created_time,updated_time,crawl_time)
  VALUES(md5('versioned-bank:' || $1::text),$1,$2,$3,$4,'[]',1005,1,$5,$5,$5)
  ON CONFLICT(unique_code) DO UPDATE SET content=excluded.content,updated_time=excluded.updated_time
  WHERE questions.pid=excluded.pid AND questions.type=excluded.type RETURNING unique_code`,
      [
        p.pid,
        p.content,
        p.type,
        p.type === 10 ? "Python 编程题" : "MySQL 数据库题",
        Date.now(),
      ],
    );
    assert(q, p.pid);
    const code = q.unique_code;
    const [last] = await manager.query(
      "SELECT max(revision) AS n FROM oj_problems WHERE question_code=$1",
      [code],
    );
    assert(revision > Number(last.n), p.pid);
    await manager.query(
      "UPDATE oj_problems SET active=false WHERE question_code=$1 AND active",
      [code],
    );
    const [row] = await manager.query(
      "INSERT INTO oj_problems(question_code,revision,active,config,max_score) VALUES ($1,$2,true,$3,$4) RETURNING id",
      [code, revision, p.config, p.score],
    );
    await manager.query(
      `INSERT INTO oj_test_cases(problem_id,case_index,is_public,input,expected)
   SELECT $1,c."index",c."isPublic",c.input,c.expected FROM jsonb_to_recordset($2::jsonb) AS c("index" int,"isPublic" boolean,input text,expected jsonb)`,
      [row.id, JSON.stringify(p.cases)],
    );
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const args = process.argv.slice(2);
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const only = onlyArg
    ? onlyArg
        .slice("--only=".length)
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : null;
  if (only) {
    assert(
      only.length > 0 && only.every((l) => l === "mysql" || l === "python"),
      "--only 仅支持 mysql 或 python",
    );
  }
  const positional = args.filter((a) => !a.startsWith("--only="));
  const bank = readBank(resolve(positional[0] || "reference/pta-v2611-oj"));
  const selected = only
    ? bank.filter((p) => only.includes(p.config.language))
    : bank;
  const counts = {};
  for (const p of selected) {
    const mode = p.config.order?.mode ?? "standard_io";
    counts[mode] = (counts[mode] || 0) + 1;
  }
  console.log({
    problems: selected.length,
    totalInBank: bank.length,
    ...(only ? { only } : {}),
    cases: selected.flatMap((p) => p.cases).length,
    counts,
  });
  if (positional[1] === "--apply") {
    const db = require("../backend/dist/database/data-source.js").default;
    try {
      await db.initialize();
      await db.transaction((m) =>
        importBank(m, bank, Number(positional[2]), { only }),
      );
      console.log(`OJ 题库已导入（${selected.length} 题）`);
    } catch {
      console.error("导入失败，请检查迁移状态、题库路径与版本号。");
      process.exitCode = 1;
    } finally {
      if (db.isInitialized) await db.destroy();
    }
  }
}
