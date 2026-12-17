import type { ProblemConfig, SqlTable } from '@sdut/oj-contracts';

export type MysqlConfig = Extract<ProblemConfig, { language: 'mysql' }>;
type Cell = string | null;
type Row = Cell[];

// The V2611 result DDL is authoritative. A CHAR identifier such as 011
// must never compare equal to 11 just because both look numeric.
function numericColumns(ddl: string): Map<string, string> {
  const types = new Map<string, string>();
  for (const m of ddl.matchAll(
    /[(,]\s*`?([\p{L}\p{N}_]+)`?\s+(float|double|decimal|int|bigint)\b/giu,
  )) {
    types.set(m[1], m[2].toLowerCase());
  }
  return types;
}
function equal(a: Cell, b: Cell, type?: string) {
  if (a === b) return true;
  if (a === null || b === null || !type) return false;
  const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  if (!number.test(a) || !number.test(b)) return false;
  const x = Number(a),
    y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (type === 'int' || type === 'bigint')
    return Number.isSafeInteger(x) && x === y;
  return (
    Math.abs(x - y) <= Math.max(1e-5, 1e-7 * Math.max(Math.abs(x), Math.abs(y)))
  );
}
export function matches(
  config: MysqlConfig,
  expected: SqlTable,
  actual: SqlTable,
): boolean {
  const { columns, rows } = expected;
  if (
    columns.length !== actual.columns.length ||
    columns.some((c, i) => actual.columns[i] !== c) ||
    rows.length !== actual.rows.length
  )
    return false;
  const types = numericColumns(config.resultTableDefinition);
  const fields = columns.map((c) => types.get(c));
  const same = (a: Row, b: Row) =>
    a.length === b.length &&
    a.length === columns.length &&
    a.every((v, i) => equal(v, b[i], fields[i]));
  const { order } = config;
  if (config.ignoreResultSetOrder !== (order.mode === 'unordered'))
    throw new Error('Inconsistent order policy');
  if (order.mode === 'strict')
    return rows.every((r, i) => same(r, actual.rows[i]));
  const keys =
    order.mode === 'grouped' ? order.keys.map((k) => columns.indexOf(k)) : [];
  if (order.mode === 'grouped' && (!keys.length || keys.includes(-1)))
    throw new Error('Missing sort key');
  // Match one occurrence at a time, only inside a contiguous reference tie.
  // Reassign an earlier match if floating point tolerance overlaps.
  for (let start = 0; start < rows.length; ) {
    let end = start + 1;
    while (
      end < rows.length &&
      keys.every((k) => rows[start][k] === rows[end][k])
    )
      end++;
    const used = new Map<number, number>();
    const assign = (i: number, seen: Set<number>): boolean => {
      for (let j = start; j < end; j++) {
        if (seen.has(j) || !same(rows[i], actual.rows[j])) continue;
        seen.add(j);
        const old = used.get(j);
        if (old === undefined || assign(old, seen)) {
          used.set(j, i);
          return true;
        }
      }
      return false;
    };
    for (let i = start; i < end; i++) if (!assign(i, new Set())) return false;
    start = end;
  }
  return true;
}
