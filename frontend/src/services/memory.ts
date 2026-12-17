import { get, post, type ApiEnvelope } from '@/api/api'
import { isAxiosError } from 'axios'
import { dbPromise, studyScope } from '@/idb/idb'
import { withBrowserLock } from '@/utils/browser-lock'
import { trackLocalWrite } from './local-writes'
import { recordCollection } from './collection-ledger'
import {
  recordHeaders,
  memoryLocalLock,
  memoryWriteVersion,
} from './record-maintenance'
import { recordsChanged } from './study-changes'
import type { CatalogQuestion } from './learning'
import {
  memoryStates,
  type MemoryAttempt,
  type MemoryState,
} from './memory-policy'
export type { MemoryAttempt, MemoryState } from './memory-policy'

export interface LocalMemoryAttempt extends MemoryAttempt {
  owner: string
  synced: boolean
}
export interface MemoryQuestion {
  pid: string
  course: number
  subject: number
  type: number
  content: string
  status?: boolean
  category?: string | null
  knowledge_label?: string | null
  difficulty?: number
  options: { id: number; txt: string }[]
  answer: string[]
  explanation?: string
  method?: string
  pitfall?: string
  solution_code?: string
}
export const memoryEligible = (question: { type: number }) =>
  [0, 1, 2].includes(question.type)

export class MemoryQuestionUnavailableError extends Error {}

function validateMemoryQuestion(
  question: MemoryQuestion | null | undefined,
  pid: string,
): MemoryQuestion {
  if (
    !question ||
    question.pid !== pid ||
    question.status === false ||
    !memoryEligible(question) ||
    !Array.isArray(question.options) ||
    !question.options.length
  )
    throw new MemoryQuestionUnavailableError('此题已失效或不再适用于记忆模式')
  return question
}
export async function getMemoryAttempts(
  owner = studyScope(),
): Promise<LocalMemoryAttempt[]> {
  return (await dbPromise).getAllFromIndex('memory_attempts', 'owner', owner)
}
export async function getMemoryStates(
  owner = studyScope(),
): Promise<MemoryState[]> {
  return (await dbPromise).getAllFromIndex('memory_states', 'owner', owner)
}
export async function getMemorySnapshot(owner = studyScope()) {
  const tx = (await dbPromise).transaction(['memory_attempts', 'memory_states'])
  const [events, states]: [LocalMemoryAttempt[], MemoryState[]] =
    await Promise.all([
      tx.objectStore('memory_attempts').index('owner').getAll(owner),
      tx.objectStore('memory_states').index('owner').getAll(owner),
    ])
  await tx.done
  return { events, states }
}
export async function getMemoryQuestion(pid: string): Promise<MemoryQuestion> {
  const db = await dbPromise
  const cached: MemoryQuestion | undefined = await db.get(
    'memory_questions',
    pid,
  )
  if (!navigator.onLine && cached) return validateMemoryQuestion(cached, pid)
  let question: MemoryQuestion | null
  try {
    question = (
      await get<ApiEnvelope<MemoryQuestion | null>>(
        `/question/${encodeURIComponent(pid)}`,
      )
    ).data.data
  } catch (error) {
    // A confirmed removal must never fall back to an old cached question.
    const status = isAxiosError(error) ? error.response?.status : undefined
    if (status === 404 || status === 410)
      throw new MemoryQuestionUnavailableError('此题已被移除')
    if (!cached) throw error
    question = cached
  }
  const validQuestion = validateMemoryQuestion(question, pid)
  await db.put('memory_questions', validQuestion)
  return validQuestion
}

export function memoryQueue(
  catalog: CatalogQuestion[],
  states: MemoryState[],
  events: MemoryAttempt[],
  now: number,
) {
  return prepareMemoryQueue(catalog, states, events)(now)
}
const questionOrder = new Intl.Collator(undefined, { numeric: true })
export function prepareMemoryQueue(
  catalog: CatalogQuestion[],
  states: MemoryState[],
  events: MemoryAttempt[],
) {
  const stateMap = new Map(states.map((state) => [state.pid, state]))
  const allowed = new Set(catalog.map((q) => q.pid))
  const fresh = catalog
    .filter((q) => memoryEligible(q) && !stateMap.has(q.pid))
    .sort((a, b) => questionOrder.compare(a.pid, b.pid))
  const learned = states.filter(
    (state) => allowed.has(state.pid) && memoryEligible(state),
  )
  const reviews = [...learned].sort(
    (a, b) =>
      a.interval - b.interval ||
      a.due_at - b.due_at ||
      b.errors - a.errors ||
      questionOrder.compare(a.pid, b.pid),
  )
  let streak = 0
  const seen = new Set<string>()
  for (const event of [...events]
    .filter((e) => e.kind === 'attempt' && allowed.has(e.pid))
    .sort(
      (a, b) =>
        a.answered_at - b.answered_at || a.event_id.localeCompare(b.event_id),
    )) {
    streak = seen.has(event.pid) ? streak + 1 : 0
    seen.add(event.pid)
  }
  return (now: number) => {
    const due = reviews.filter((state) => state.due_at <= now)
    const next = streak >= 5 && fresh.length ? fresh[0] : due[0] || fresh[0]
    return {
      next,
      fresh: fresh.length,
      due: due.length,
      wrong: learned.filter((state) => state.wrong).length,
      nextDue: learned.reduce<number | undefined>(
        (next, state) =>
          state.due_at > now && (next === undefined || state.due_at < next)
            ? state.due_at
            : next,
        undefined,
      ),
    }
  }
}

// This short local lock is independent of the network sync lock.
async function putEvent(event: LocalMemoryAttempt) {
  const db = await dbPromise
  const tx = db.transaction(['memory_attempts', 'memory_states'], 'readwrite')
  const store = tx.objectStore('memory_attempts')
  const existing: LocalMemoryAttempt | undefined = await store.get([
    event.owner,
    event.event_id,
  ])
  if (existing) {
    await tx.done
    return
  }
  const events: LocalMemoryAttempt[] = await store
    .index('owner_pid')
    .getAll([event.owner, event.pid])
  await store.put(event)
  const state = memoryStates([
    ...events.filter((e) => e.pid === event.pid),
    event,
  ])[0]
  if (state)
    await tx.objectStore('memory_states').put({ ...state, owner: event.owner })
  await tx.done
}

class MemoryRecordChangedError extends Error {}
export async function saveMemoryAttempt(
  event: MemoryAttempt,
  owner: string,
  expectedState?: MemoryState,
  expectedRevision = memoryWriteVersion(owner),
) {
  return trackLocalWrite(
    () =>
      withBrowserLock(memoryLocalLock(owner), async () => {
        if (owner !== studyScope())
          throw new MemoryRecordChangedError('账号已切换，请重新进入记忆模式')
        if (memoryWriteVersion(owner) !== expectedRevision)
          throw new MemoryRecordChangedError('记忆记录已清理，请重新取题')
        const db = await dbPromise
        const existing: LocalMemoryAttempt | undefined = await db.get(
          'memory_attempts',
          [owner, event.event_id],
        )
        if (existing) return existing
        const current: MemoryState | undefined = await db.get('memory_states', [
          owner,
          event.pid,
        ])
        if (
          event.kind === 'attempt' &&
          (current?.answered_at !== expectedState?.answered_at ||
            current?.last_event_id !== expectedState?.last_event_id)
        )
          throw new MemoryRecordChangedError(
            '该题记录已在其他页面更新，请重新取题',
          )
        if (event.kind === 'correction') {
          if (!event.correction_of)
            throw new MemoryRecordChangedError('缺少原作答记录，请重新取题')
          const original: LocalMemoryAttempt | undefined = await db.get(
            'memory_attempts',
            [owner, event.correction_of],
          )
          if (
            !original ||
            original.kind !== 'attempt' ||
            original.correct ||
            original.pid !== event.pid
          )
            throw new MemoryRecordChangedError('原作答记录已变化，请重新取题')
        }
        await putEvent({
          ...event,
          answer: [...event.answer],
          owner,
          synced: false,
        })
        recordCollection(
          'memory',
          owner,
          (await db.countFromIndex('memory_attempts', 'owner', owner)) > 1,
        )
        recordsChanged()
        return event
      }),
    (error) => !(error instanceof MemoryRecordChangedError),
  )
}

// syncAll already holds study-sync:<owner> and refreshes reset revisions first.
export async function syncMemory() {
  const owner = studyScope()
  if (owner === 'guest') return
  const config = { headers: recordHeaders('memory', owner) }
  const version = memoryWriteVersion(owner)
  const pending = (await getMemoryAttempts(owner))
    .filter((e) => !e.synced)
    .sort(
      (a, b) =>
        a.answered_at - b.answered_at ||
        (a.kind === b.kind
          ? a.event_id.localeCompare(b.event_id)
          : Number(b.kind === 'attempt') - Number(a.kind === 'attempt') ||
            a.event_id.localeCompare(b.event_id)),
    )
  let changed = false
  try {
    // Stop on failure so a correction cannot overtake its original attempt.
    for (const event of pending) {
      if (owner !== studyScope()) return
      const response = await post<ApiEnvelope<MemoryAttempt>>(
        '/learning/memory',
        event,
        config,
      )
      const count = await mergeMemoryEvents(
        owner,
        version,
        [response.data.data],
        true,
      )
      if (count < 0) return
      changed ||= count > 0
    }
    const response = await get<ApiEnvelope<MemoryAttempt[]>>(
      '/learning/memory',
      undefined,
      config,
    )
    for (let start = 0; start < response.data.data.length; start += 200) {
      const count = await mergeMemoryEvents(
        owner,
        version,
        response.data.data.slice(start, start + 200),
      )
      if (count < 0) return
      changed ||= count > 0
    }
  } finally {
    if (changed && owner === studyScope()) recordsChanged()
  }
}

async function mergeMemoryEvents(
  owner: string,
  version: string,
  events: MemoryAttempt[],
  acknowledge = false,
) {
  return withBrowserLock(memoryLocalLock(owner), async () => {
    if (owner !== studyScope() || memoryWriteVersion(owner) !== version)
      return -1
    const tx = (await dbPromise).transaction(
      ['memory_attempts', 'memory_states'],
      'readwrite',
    )
    const affected = new Set<string>()
    for (const event of events) {
      const local: LocalMemoryAttempt | undefined = await tx
        .objectStore('memory_attempts')
        .get([owner, event.event_id])
      // Server events are immutable. Preserve unsent local attempts during a pull.
      if (local && (local.synced || !acknowledge)) continue
      await tx
        .objectStore('memory_attempts')
        .put({ ...event, owner, synced: true })
      affected.add(event.pid)
    }
    for (const pid of affected) {
      const history: LocalMemoryAttempt[] = await tx
        .objectStore('memory_attempts')
        .index('owner_pid')
        .getAll([owner, pid])
      const state = memoryStates(history)[0]
      if (state) await tx.objectStore('memory_states').put({ ...state, owner })
    }
    await tx.done
    return affected.size
  })
}
