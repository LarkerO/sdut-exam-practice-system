import type { MysqlConfig } from './checker';

const functions = new Set([
  'COUNT',
  'MIN',
  'MAX',
  'SUM',
  'AVG',
  'YEAR',
  'MONTH',
  'DAY',
  'DATE',
  'DATEDIFF',
  'DATE_FORMAT',
  'IF',
  'IFNULL',
  'NULLIF',
  'COALESCE',
  'ROUND',
  'FLOOR',
  'CEIL',
  'ABS',
  'LOWER',
  'UPPER',
  'LENGTH',
  'CHAR_LENGTH',
  'LEFT',
  'RIGHT',
  'SUBSTRING',
  'SUBSTR',
  'TRIM',
  'CONCAT',
  'CAST',
  'CONVERT',
  'DECIMAL',
  'CHAR',
  'IN',
  'VALUES',
  'VALUE',
  'SELECT',
  'DISTINCT',
  'WHERE',
  'HAVING',
  'BY',
  'AND',
  'OR',
  'NOT',
  'ON',
  'AS',
  'WHEN',
  'THEN',
  'ELSE',
  'ALL',
]);
const banned = new Set([
  'INFORMATION_SCHEMA',
  'PERFORMANCE_SCHEMA',
  'MYSQL',
  'SYS',
  'INTO',
  'OUTFILE',
  'DUMPFILE',
  'PROCEDURE',
  'LOCK',
  'FOR',
  'WITH',
  'RECURSIVE',
  'CURRENT_USER',
  'SESSION_USER',
  'SYSTEM_USER',
  'CURRENT_ROLE',
  'TABLE',
  'LATERAL',
  'SQL_CALC_FOUND_ROWS',
]);
export function operation(config: MysqlConfig) {
  const allowed = config.permissions.filter((x) => x !== 'SELECT');
  if (!config.permissions.includes('SELECT'))
    throw new Error('Missing SELECT permission');
  if (config.kind === 'query' && !allowed.length) return 'SELECT';
  if (
    config.kind === 'modify' &&
    allowed.length === 1 &&
    ['INSERT', 'DELETE', 'UPDATE'].includes(allowed[0])
  )
    return allowed[0];
  throw new Error('Invalid SQL permissions');
}

// Conservative lexical gate for the single-table V2611 exercises. MySQL
// parses the statement; table grants and the private server enforce isolation.
export function checkPolicy(sql: string, config: MysqlConfig): string | null {
  if (!sql.trim()) return '请输入有效的 SQL 语句。';
  if (Buffer.byteLength(sql) > config.codeBytes)
    return `SQL 长度超过上限（${Math.round(config.codeBytes / 1024)} KiB）。`;
  const op = operation(config);
  const scan =
    /\s+|'(?:''|[^'\\])*'|"(?:""|[^"\\])*"|`[^`\\]+`|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|[(),;.*+=<>!%\/-]/uy;
  const words: string[] = [];
  for (let n = 0; n < sql.length; ) {
    scan.lastIndex = n;
    const m = scan.exec(sql);
    if (sql.startsWith('/*', n) || sql.startsWith('--', n))
      return '当前判题环境不支持 SQL 注释（-- 或 /* */），请移除后重试。';
    if (!m) {
      const sample = sql.slice(n, n + 12).replace(/\s+/g, ' ');
      return `包含不支持的字符或未闭合的引号（位于 "${sample}" 附近）。`;
    }
    n = scan.lastIndex;
    const t = m[0];
    if (!t.trim()) continue;
    if (t.startsWith("'") || t.startsWith('"')) {
      words.push('?');
      continue;
    }
    const word = t.replace(/^`|`$/g, '').toUpperCase();
    if (
      banned.has(word) &&
      !(word === 'INTO' && op === 'INSERT' && words.length === 1)
    )
      return `本题不支持使用关键字 ${word}，请改用基础单表语句。`;
    words.push(word);
  }
  if (words.at(-1) === ';') words.pop();
  if (!words.length) return '请输入有效的 SQL 语句。';
  if (words[0] !== op) return `本题要求提交 ${op} 语句（不能以 ${words[0]} 开头）。`;
  if (words.includes(';')) return '每次仅允许提交单条 SQL 语句，请勿包含多个分号。';
  // The insert exercises supply literal rows, never an unbounded INSERT SELECT.
  if (op === 'INSERT' && (words.includes('SELECT') || words.includes('JOIN')))
    return '本题的 INSERT 语句不支持结合 SELECT 或 JOIN 使用。';
  for (let i = 1; i < words.length; i++) {
    const prev = words[i - 1];
    if (words[i] === '(' && /^[\p{L}_]/u.test(prev) && !functions.has(prev)) {
      if (!(op === 'INSERT' && prev === config.table.toUpperCase()))
        return `暂不支持函数或语法 ${prev}(...)，请改用常用标准 SQL 写法。`;
    }
  }
  return null;
}

export function accepts(sql: string, config: MysqlConfig): boolean {
  return checkPolicy(sql, config) === null;
}
