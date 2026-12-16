import type { PracticeSession } from './practice-sessions'

// Keep the original order on disk. Temporarily unavailable questions can
// return on a later resume without losing their answers or position.
export function availableOrder(record: PracticeSession, live: string[]) {
  const available = new Set(live)
  if (!record.sequence?.length && available.size)
    record.sequence = [...available]
  return (record.sequence ?? []).filter((pid) => available.has(pid))
}

// One-based indices, with zero meaning that no unanswered question remains.
export function nextUnanswered(
  sequence: string[],
  answered: ReadonlySet<string>,
  after: number,
) {
  for (let i = 0; i < sequence.length; i++) {
    const index = (after + i) % sequence.length
    if (!answered.has(sequence[index])) return index + 1
  }
  return 0
}

export function resumeIndex(record: PracticeSession, sequence: string[]) {
  const answered = new Set(Object.keys(record.answers))
  const { pid, index } = record.config
  const drafts = Object.keys(record.drafts ?? {}).reverse()
  if (record.draft) drafts.unshift(record.draft.pid)
  if (pid && record.drafts?.[pid]) drafts.unshift(pid)
  const draft = drafts.find((id) => !answered.has(id) && sequence.includes(id))
  if (draft) return sequence.indexOf(draft) + 1
  const saved = pid ? sequence.indexOf(pid) : -1
  const start = saved >= 0 ? saved : Math.max(0, (index || 1) - 1)
  return (
    nextUnanswered(sequence, answered, start) ||
    Math.min(start + 1, sequence.length)
  )
}
