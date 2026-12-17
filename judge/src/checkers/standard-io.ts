function normalizeNewlines(value: string): string {
  return value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function stripSingleTrailingNewline(value: string): string {
  return value.endsWith('\n') ? value.slice(0, -1) : value;
}

/**
 * Standard I/O comparison for V2611 Python problems:
 * - normalizes CRLF/CR to LF
 * - allows a single trailing newline difference
 * - preserves punctuation and all spaces
 */
export function matchesStandardIo(expected: string, actual: string): boolean {
  const exp = stripSingleTrailingNewline(normalizeNewlines(expected));
  const act = stripSingleTrailingNewline(normalizeNewlines(actual));
  return exp === act;
}
