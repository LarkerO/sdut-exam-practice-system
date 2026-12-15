export type InlineNode =
  | { type: 'text'; text: string; start: number; end: number }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'em'; children: InlineNode[] }
  | { type: 'code'; text: string; start: number; end: number }
  | { type: 'br' }

export type BlockNode =
  | { type: 'plain'; text: string; start: number; end: number }
  | { type: 'heading'; level: 1 | 2 | 3 | 4; children: InlineNode[] }
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'blockquote'; children: InlineNode[] }
  | { type: 'list'; ordered: boolean; items: InlineNode[][] }
  | { type: 'table'; headers: InlineNode[][]; rows: InlineNode[][][] }
  | { type: 'hr' }

export interface ParsedRecitationDocument {
  blocks: BlockNode[]
  plainText: string
}

interface OffsetTracker {
  parts: string[]
  offset: number
}

function pushText(tracker: OffsetTracker, text: string): { start: number; end: number } {
  const start = tracker.offset
  tracker.parts.push(text)
  tracker.offset += text.length
  return { start, end: tracker.offset }
}

function parseInline(input: string, tracker: OffsetTracker): InlineNode[] {
  const nodes: InlineNode[] = []
  let i = 0
  let buf = ''

  const flushBuf = () => {
    if (!buf) return
    const { start, end } = pushText(tracker, buf)
    nodes.push({ type: 'text', text: buf, start, end })
    buf = ''
  }

  while (i < input.length) {
    // Escaped markdown punctuation
    if (input[i] === '\\' && i + 1 < input.length && /[*_`\\|]/.test(input[i + 1])) {
      buf += input[i + 1]
      i += 2
      continue
    }

    // Inline code `...`
    if (input[i] === '`') {
      const close = input.indexOf('`', i + 1)
      if (close > i + 1) {
        flushBuf()
        const codeText = input.slice(i + 1, close)
        const { start, end } = pushText(tracker, codeText)
        nodes.push({ type: 'code', text: codeText, start, end })
        i = close + 1
        continue
      }
    }

    // Bold **...**
    if (input[i] === '*' && input[i + 1] === '*') {
      const close = input.indexOf('**', i + 2)
      if (close > i + 2) {
        flushBuf()
        const inner = input.slice(i + 2, close)
        nodes.push({ type: 'strong', children: parseInline(inner, tracker) })
        i = close + 2
        continue
      }
    }

    // Italic *...* (single asterisk, not followed by space)
    if (input[i] === '*' && input[i + 1] !== '*' && input[i + 1] !== ' ') {
      const close = input.indexOf('*', i + 1)
      if (close > i + 1 && input[close - 1] !== ' ') {
        flushBuf()
        const inner = input.slice(i + 1, close)
        nodes.push({ type: 'em', children: parseInline(inner, tracker) })
        i = close + 1
        continue
      }
    }

    buf += input[i]
    i++
  }

  flushBuf()
  return nodes
}

function parseInlineLines(lines: string[], tracker: OffsetTracker): InlineNode[] {
  const result: InlineNode[] = []
  lines.forEach((line, index) => {
    if (index > 0) result.push({ type: 'br' })
    result.push(...parseInline(line, tracker))
  })
  return result
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim()
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1)
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1)
  return trimmed.split('|').map((cell) => cell.trim())
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line)
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

function isTableLine(line: string): boolean {
  const trimmed = line.trim()
  return trimmed.includes('|') && (trimmed.startsWith('|') || trimmed.endsWith('|'))
}

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index]
  const trimmed = line.trim()
  if (!trimmed) return true
  if (/^#{1,4}\s+/.test(trimmed)) return true
  if (/^([-*_])\1{2,}$/.test(trimmed)) return true
  if (/^>\s?/.test(trimmed)) return true
  if (/^[-*+]\s+/.test(trimmed)) return true
  if (/^\d+\.\s+/.test(trimmed)) return true
  if (
    index + 1 < lines.length &&
    isTableLine(line) &&
    isTableSeparator(lines[index + 1])
  ) {
    return true
  }
  return false
}

export function parseRecitationDocument(
  text: string,
  markdown = false,
): ParsedRecitationDocument {
  if (!markdown) {
    return {
      blocks: [{ type: 'plain', text, start: 0, end: text.length }],
      plainText: text,
    }
  }

  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const tracker: OffsetTracker = { parts: [], offset: 0 }
  const blocks: BlockNode[] = []
  let i = 0

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Horizontal rule
    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' })
      i++
      continue
    }

    // Heading (# .. ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4
      blocks.push({
        type: 'heading',
        level,
        children: parseInline(headingMatch[2].trim(), tracker),
      })
      i++
      continue
    }

    // Table
    if (
      i + 1 < lines.length &&
      isTableLine(raw) &&
      isTableSeparator(lines[i + 1])
    ) {
      const headerCells = splitTableRow(raw)
      const headers = headerCells.map((cell) => parseInline(cell, tracker))
      i += 2
      const rows: InlineNode[][][] = []
      while (i < lines.length && lines[i].trim() && isTableLine(lines[i])) {
        const rowCells = splitTableRow(lines[i])
        rows.push(rowCells.map((cell) => parseInline(cell, tracker)))
        i++
      }
      blocks.push({ type: 'table', headers, rows })
      continue
    }

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = []
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      blocks.push({
        type: 'blockquote',
        children: parseInlineLines(quoteLines, tracker),
      })
      continue
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: InlineNode[][] = []
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(
          parseInline(lines[i].trim().replace(/^[-*+]\s+/, ''), tracker),
        )
        i++
      }
      blocks.push({ type: 'list', ordered: false, items })
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineNode[][] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          parseInline(lines[i].trim().replace(/^\d+\.\s+/, ''), tracker),
        )
        i++
      }
      blocks.push({ type: 'list', ordered: true, items })
      continue
    }

    // Paragraph (collect consecutive non-block lines)
    const paraLines: string[] = [raw.trimEnd()]
    i++
    while (i < lines.length && !isBlockStart(lines, i)) {
      paraLines.push(lines[i].trimEnd())
      i++
    }
    blocks.push({
      type: 'paragraph',
      children: parseInlineLines(paraLines, tracker),
    })
  }

  return {
    blocks,
    plainText: tracker.parts.join(''),
  }
}

export function getRecitationPlainText(text: string, markdown = false): string {
  return parseRecitationDocument(text, markdown).plainText
}
