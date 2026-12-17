import { isProxy, toRaw } from 'vue'
import { dbPromise, studyScope } from '@/idb/idb'
import { createEventId } from '@/utils/uuid'
import type { ReadingSession } from './reading-session'
import type { MemoryQuestion } from './memory'
import { trackLocalWrite } from './local-writes'
import { recordsChanged } from './study-changes'
import { recordCollection } from './collection-ledger'
import { recordHeaders } from './record-maintenance'
import type { PracticeAttempt } from './learning'

export interface SessionQuestion extends Omit<MemoryQuestion, 'answer'> {
  index: number
  unique_code?: string
  answer: string[] | string[][]
  sub_options?: {
    id: number
    txt: string
    tg?: string
    list?: { id: number; txt: string; xx?: string }[]
  }[]
}
export interface PracticeSession {
  owner: string
  revision: string
  id: string
  mode: 'instant' | 'mock'
  config: ReadingSession
  // Optional for records created before question order and write versions were saved.
  sequence?: string[]
  writeVersion?: number
  conflictCopy?: boolean
  startedAt: number
  submittedAt?: number
  elapsed: number
  index: number
  questions: SessionQuestion[]
  answers: Record<string, string[] | string[][]>
  draft?: { pid: string; choice: string[] | string[][] }
  drafts?: Record<string, string[] | string[][]>
  results: Record<string, boolean | null>
  /** Persisted idempotent request IDs for mock-exam OJ batch submission. */
  ojBatchRequestIds?: Record<string, string>
}
export function newPracticeSession(
  mode: PracticeSession['mode'],
  config: ReadingSession,
): PracticeSession {
  return {
    owner: studyScope(),
    revision: practiceWriteVersion(),
    id: createEventId(),
    mode,
    config,
    startedAt: Date.now(),
    elapsed: 0,
    index: 0,
    questions: [],
    answers: {},
    results: {},
  }
}
export function practiceWriteVersion(owner = studyScope()) {
  return (
    recordHeaders('attempts', owner)['X-Study-Revision'] +
    ':' +
    (localStorage.getItem('practice_local_epoch:' + owner) || '0')
  )
}
function validateWrite(snapshot: PracticeSession) {
  if (snapshot.revision !== practiceWriteVersion(snapshot.owner))
    throw new Error('刷题记录已清理，请返回重新开始')
}
// Question objects are immutable after loading. Only the list grows in instant
// mode. Let IndexedDB clone their HTML instead of serializing it on every tap,
// while falling back to cloning any item that accidentally holds a Vue proxy.
function rawQuestions(questions: PracticeSession['questions']) {
  return toRaw(questions).map((question) => {
    const raw = toRaw(question)
    if (!isProxy(question) && !Object.values(raw).some(isProxy)) return raw
    return JSON.parse(JSON.stringify(raw)) as SessionQuestion
  })
}

function snapshotSession(session: PracticeSession): PracticeSession {
  const { questions, ...state } = toRaw(session)
  return {
    ...JSON.parse(JSON.stringify(state)),
    questions: rawQuestions(questions),
  }
}

function workState(record: PracticeSession) {
  return JSON.stringify([record.answers, record.drafts, record.draft])
}

export function createPracticeWriter(
  initial?: PracticeSession | null,
  onCopy?: () => void,
) {
  let pending: PracticeSession | undefined
  let running: Promise<void> | undefined
  let baseline = initial ? workState(initial) : undefined
  // Resumed tabs must not bump writeVersion until they actually modify work
  // or migrate legacy fields, or merely opening a record forces the active tab
  // into a conflict copy.
  let activeWriter = !initial?.writeVersion

  async function drain(session: PracticeSession) {
    try {
      while (pending) {
        const snapshot = pending
        pending = undefined
        try {
          // Queued edits may predate the preceding transaction's commit.
          snapshot.id = session.id
          snapshot.writeVersion = session.writeVersion
          snapshot.conflictCopy = session.conflictCopy
          if (await saveSnapshot(snapshot, baseline, activeWriter)) {
            activeWriter = true
            baseline = workState(snapshot)
            const copied = snapshot.id !== session.id
            session.id = snapshot.id
            session.writeVersion = snapshot.writeVersion
            session.conflictCopy = snapshot.conflictCopy
            if (copied) onCopy?.()
          }
        } catch (cause) {
          // A newer full snapshot can still save all changes.
          if (!pending) throw cause
        }
      }
    } finally {
      running = undefined
    }
  }

  return (session: PracticeSession) =>
    trackLocalWrite(() => {
      pending = snapshotSession(session)
      return (running ??= drain(session))
    })
}

async function saveSnapshot(
  snapshot: PracticeSession,
  baseline?: string,
  activeWriter = true,
) {
  validateWrite(snapshot)
  const tx = (await dbPromise).transaction('practice_sessions', 'readwrite')
  const existing = (await tx.store.get([snapshot.owner, snapshot.id])) as
    | PracticeSession
    | undefined
  validateWrite(snapshot)
  const work = workState(snapshot)
  if (existing) {
    const migrated =
      (!existing.sequence?.length && Boolean(snapshot.sequence?.length)) ||
      (Boolean(existing.draft) && !snapshot.draft)
    const submitting = Boolean(snapshot.submittedAt && !existing.submittedAt)
    if (!activeWriter && work === baseline && !migrated && !submitting) {
      await tx.done
      return false
    }
    if (
      (existing.writeVersion ?? 0) !== (snapshot.writeVersion ?? 0) ||
      existing.submittedAt
    ) {
      // A background timer must never roll back another tab. Keep divergent
      // answers separately, including mock edits and partial instant answers.
      if (work === baseline || work === workState(existing)) {
        await tx.done
        return false
      }
      snapshot.id = createEventId()
      snapshot.conflictCopy = true
      snapshot.writeVersion = 0
    }
  }
  snapshot.writeVersion = (snapshot.writeVersion ?? 0) + 1
  await tx.store.put(snapshot)
  await tx.done
  return true
}
export async function getPracticeSessions(): Promise<PracticeSession[]> {
  const owner = studyScope()
  return (
    await (await dbPromise).getAllFromIndex('practice_sessions', 'owner', owner)
  ).sort((a, b) => b.startedAt - a.startedAt)
}
export async function submitPracticeSession(session: PracticeSession) {
  const snapshot = snapshotSession(session)
  await trackLocalWrite(async () => {
    validateWrite(snapshot)
    const db = await dbPromise
    const tx = db.transaction(
      ['practice_sessions', 'practice_attempts'],
      'readwrite',
    )
    const existing = (await tx
      .objectStore('practice_sessions')
      .get([snapshot.owner, snapshot.id])) as PracticeSession | undefined
    validateWrite(snapshot)
    if (existing?.submittedAt)
      throw new Error('这次测试已经交卷，请返回记录查看分析')
    if ((existing?.writeVersion ?? 0) !== (snapshot.writeVersion ?? 0))
      throw new Error('其他页面已更新这次测试，请返回刷题记录后重新打开')
    snapshot.writeVersion = (snapshot.writeVersion ?? 0) + 1
    const hadPrevious =
      (await tx
        .objectStore('practice_attempts')
        .index('owner')
        .count(snapshot.owner)) > 0
    for (const q of snapshot.questions) {
      if (q.type === 10 || q.type === 11) continue
      const correct = snapshot.results[q.pid]
      if (typeof correct !== 'boolean') continue
      const attempt: PracticeAttempt = {
        owner: snapshot.owner,
        event_id: createEventId(),
        pid: q.pid,
        answer: snapshot.answers[q.pid],
        correct,
        self_assessed: false,
        answered_at: snapshot.submittedAt!,
        synced: false,
      }
      await tx.objectStore('practice_attempts').put(attempt)
    }
    await tx.objectStore('practice_sessions').put(snapshot)
    await tx.done
    if (
      Object.values(snapshot.results).some(
        (result) => typeof result === 'boolean',
      )
    )
      recordCollection('attempts', snapshot.owner, hadPrevious)
    recordsChanged()
  })
}
export const formatDuration = (ms: number) =>
  `${Math.floor(ms / 60000)}分${Math.floor(ms / 1000) % 60}秒`
