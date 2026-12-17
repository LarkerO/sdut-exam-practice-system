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
export function accepts(sql: string, config: MysqlConfig): boolean {
  if (!sql.trim() || Buffer.byteLength(sql) > config.codeBytes) return false;
  const op = operation(config);
  const scan =
    /\s+|'(?:''|[^'\\])*'|"(?:""|[^"\\])*"|`[^`\\]+`|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|[(),;.*+=<>!%\/-]/uy;
  const words: string[] = [];
  for (let n = 0; n < sql.length; ) {
    scan.lastIndex = n;
    const m = scan.exec(sql);
    if (!m || sql.startsWith('/*', n) || sql.startsWith('--', n)) return false;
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
      return false;
    words.push(word);
  }
  if (words.at(-1) === ';') words.pop();
  if (words[0] !== op || words.includes(';')) return false;
  // The insert exercises supply literal rows, never an unbounded INSERT SELECT.
  if (op === 'INSERT' && (words.includes('SELECT') || words.includes('JOIN')))
    return false;
  for (let i = 1; i < words.length; i++) {
    const prev = words[i - 1];
    if (words[i] === '(' && /^[\p{L}_]/u.test(prev) && !functions.has(prev)) {
      if (!(op === 'INSERT' && prev === config.table.toUpperCase()))
        return false;
    }
  }
  return true;
}
