import { getFolderContent, type StarItem } from '@/idb/star_questions.db'
import { studyScope } from '@/idb/idb'
import { getMemoryStates } from './memory'

export interface WrongQuestion extends StarItem {
  sources: ('practice' | 'memory')[]
}
// A display-only union. Never pass this union to the legacy star sync writer.
export async function getWrongQuestions(
  owner = studyScope(),
): Promise<WrongQuestion[]> {
  const [legacy, memory] = await Promise.all([
    getFolderContent('wrong', owner),
    getMemoryStates(owner),
  ])
  const items = new Map<string, WrongQuestion>(
    legacy.map((item) => [item.pid, { ...item, sources: ['practice'] }]),
  )
  for (const state of memory.filter((state) => state.wrong)) {
    const existing = items.get(state.pid)
    if (existing) existing.sources.push('memory')
    else
      items.set(state.pid, {
        pid: state.pid,
        course: state.course,
        subject: state.subject,
        type: state.type,
        time: String(state.answered_at),
        sources: ['memory'],
      })
  }
  return [...items.values()]
}
