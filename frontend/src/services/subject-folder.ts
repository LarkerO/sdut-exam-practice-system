import { dbPromise, scopedKey, studyScope } from '@/idb/idb'
import type { StarItem } from '@/idb/star_questions.db'
import { createEventId } from '@/utils/uuid'
import { withBrowserLock } from '@/utils/browser-lock'
import { memoryLocalLock } from './record-maintenance'
import { trackLocalWrite } from './local-writes'
import type { LocalMemoryAttempt, MemoryState } from './memory'
import {
  migrateStudyQueue,
  recordsChanged,
  type PendingChange,
} from './study-changes'

export interface SubjectTarget {
  owner: string
  course: number
  subject: number
  name: string
}

export type SubjectFolder = 'wrong' | 'favorite'

export function clearSubjectFolder(
  target: SubjectTarget,
  folder: SubjectFolder,
) {
  const { owner, course, subject } = target
  const matches = (item: Pick<StarItem, 'course' | 'subject'>) =>
    item.course === course && item.subject === subject
  return trackLocalWrite(() =>
    withBrowserLock(memoryLocalLock(owner), async () => {
      await migrateStudyQueue(owner)
      const db = await dbPromise
      if (owner !== studyScope()) throw new Error('账号已切换')
      // The folder, pending removals and memory events commit together or not at all.
      const tx = db.transaction(
        ['star_questions', 'study_sync', 'memory_states', 'memory_attempts'],
        'readwrite',
      )
      const folderName = scopedKey(folder, owner)
      const kind = folder === 'favorite' ? 'favorite' : 'star'
      const folders = tx.objectStore('star_questions')
      const items: StarItem[] = (await folders.get(folderName))?.items ?? []
      const removed = new Set(items.filter(matches).map((item) => item.pid))
      if (removed.size) {
        const sync = tx.objectStore('study_sync')
        const state = await sync.get(owner)
        const pending: PendingChange[] = state.pending.filter(
          (item: PendingChange) => item.kind !== kind || !removed.has(item.pid),
        )
        for (const pid of removed)
          pending.push({ id: createEventId(), kind, pid, remove: true })
        await sync.put({ ...state, pending }, owner)
        await folders.put({
          folderName,
          items: items.filter((item) => !matches(item)),
        })
      }
      if (folder === 'wrong') {
        const states = tx.objectStore('memory_states')
        const memory: MemoryState[] = await states.index('owner').getAll(owner)
        for (const state of memory) {
          if (!matches(state) || !state.wrong || !state.last_event_id) continue
          const event: LocalMemoryAttempt = {
            event_id: createEventId(),
            owner,
            synced: false,
            pid: state.pid,
            course,
            subject,
            type: state.type,
            answer: [],
            correct: false,
            answered_at: Math.max(Date.now(), state.answered_at),
            kind: 'dismiss',
            correction_of: state.last_event_id,
          }
          await tx.objectStore('memory_attempts').put(event)
          await states.put({ ...state, owner, wrong: false })
          removed.add(state.pid)
        }
      }
      await tx.done
      if (removed.size) recordsChanged()
      return removed.size
    }),
  )
}
