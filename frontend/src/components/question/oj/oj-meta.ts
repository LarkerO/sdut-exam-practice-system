import type { SqlOrder, Status, Verdict } from '@sdut/oj-contracts'

export type DisplayVerdict = Verdict | 'SE' | Status

export interface VerdictMeta {
  label: string
  short: string
  color: 'success' | 'error' | 'warning' | 'primary' | 'neutral'
}

export function verdictMeta(
  status: Status,
  verdict: Verdict | 'SE' | null,
): VerdictMeta {
  if (status === 'pending') {
    return { label: '排队中', short: '排队', color: 'neutral' }
  }
  if (status === 'running') {
    return { label: '判题中', short: '运行', color: 'primary' }
  }
  if (status === 'cancelled') {
    return { label: '已取消', short: '取消', color: 'neutral' }
  }
  switch (verdict) {
    case 'AC':
      return { label: '通过 (AC)', short: 'AC', color: 'success' }
    case 'WA':
      return { label: '答案错误 (WA)', short: 'WA', color: 'error' }
    case 'PE':
      return { label: '格式错误 (PE)', short: 'PE', color: 'warning' }
    case 'CE':
      return { label: '语法/规则错误 (CE)', short: 'CE', color: 'warning' }
    case 'RE':
      return { label: '运行错误 (RE)', short: 'RE', color: 'error' }
    case 'TLE':
      return { label: '超时 (TLE)', short: 'TLE', color: 'warning' }
    case 'MLE':
      return { label: '超内存 (MLE)', short: 'MLE', color: 'warning' }
    case 'OLE':
      return { label: '输出超限 (OLE)', short: 'OLE', color: 'warning' }
    case 'SE':
      return { label: '系统错误 (SE)', short: 'SE', color: 'neutral' }
    default:
      return {
        label: status === 'failed' ? '判题失败 (SE)' : '未知',
        short: status === 'failed' ? 'SE' : '—',
        color: 'neutral',
      }
  }
}

export function orderLabel(order: SqlOrder): string {
  if (order.mode === 'unordered') return '忽略行序（保留重复行）'
  if (order.mode === 'strict') return '严格按行序比较'
  return `按 ${order.keys.join('、')} 分组有序（同键组内可换序）`
}

/**
 * Extracts table name -> column names from a CREATE TABLE DDL string
 * so SQL autocomplete stays scoped strictly to the current problem's table.
 */
export function parseSqlSchema(
  schema: string,
  fallbackTable?: string,
): Record<string, string[]> {
  const result: Record<string, string[]> = {}
  const tableRegex =
    /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:`([^`]+)`|([\p{L}_][\p{L}\p{N}_]*))\s*\(([\s\S]*?)\)\s*(?:ENGINE|DEFAULT|CHARSET|COMMENT|;|$)/giu
  let match: RegExpExecArray | null
  while ((match = tableRegex.exec(schema)) !== null) {
    const tableName = match[1] || match[2]
    const body = match[3] || ''
    const columns: string[] = []
    for (const rawLine of body.split(/,(?![^()]*\))/)) {
      const line = rawLine.trim()
      if (!line) continue
      if (
        /^(?:PRIMARY|UNIQUE|KEY|INDEX|CONSTRAINT|FOREIGN|FULLTEXT|SPATIAL|CHECK)\b/i.test(
          line,
        )
      )
        continue
      const colMatch = /^(?:`([^`]+)`|([\p{L}_][\p{L}\p{N}_]*))\s+/u.exec(line)
      const colName = colMatch?.[1] || colMatch?.[2]
      if (colName && !columns.includes(colName)) columns.push(colName)
    }
    if (tableName) result[tableName] = columns
  }
  if (!Object.keys(result).length && fallbackTable) {
    result[fallbackTable] = []
  }
  return result
}
