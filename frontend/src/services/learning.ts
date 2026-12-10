import { get, post, type ApiEnvelope } from '@/api/api'
import { dbPromise, studyScope } from '@/idb/idb'
import { recordHeaders } from './record-maintenance'
import { recordsChanged } from './study-changes'
import { trackLocalWrite } from './local-writes'
import { recordCollection } from './collection-ledger'

export interface CatalogQuestion {
  pid: string
  course: number
  subject: number
  type: number
  category: string | null
  knowledge_label?: string | null
}
export interface PracticeAttempt {
  owner: string
  event_id: string
  pid: string
  answer?: string[] | string[][]
  self_correct?: boolean
  correct: boolean
  self_assessed: boolean
  answered_at: number
  synced: boolean
}
let catalogRequest: Promise<CatalogQuestion[]> | undefined
let lastCatalogRequest = 0
let cachedText: string | null = null
let cachedCatalog: CatalogQuestion[] | undefined
function readCatalog() {
  try {
    const text = localStorage.getItem('question_catalog')
    if (!text) {
      cachedText = null
      cachedCatalog = undefined
      return
    }
    if (text === cachedText) return cachedCatalog
    const value: unknown = JSON.parse(text)
    if (
      Array.isArray(value) &&
      value.every(
        (q) =>
          q &&
          typeof q.pid === 'string' &&
          Number.isInteger(q.course) &&
          Number.isInteger(q.subject) &&
          Number.isInteger(q.type),
      )
    ) {
      cachedText = text
      cachedCatalog = value
      return cachedCatalog
    }
  } catch {
    /* A damaged or unavailable cache must not prevent network recovery. */
  }
}
async function fetchCatalog(): Promise<CatalogQuestion[]> {
  if (!catalogRequest) {
    lastCatalogRequest = Date.now()
    catalogRequest = get<ApiEnvelope<CatalogQuestion[]>>('/question/catalog')
      .then((response) => {
        const catalog = response.data.data
        try {
          localStorage.setItem('question_catalog', JSON.stringify(catalog))
        } catch {
          /* Keep a successful network response available when storage is full. */
        }
        return catalog
      })
      .finally(() => {
        catalogRequest = undefined
      })
  }
  return catalogRequest
}
export async function getCatalog(
  options: { refresh?: boolean } = {},
): Promise<CatalogQuestion[]> {
  if (options.refresh && navigator.onLine) return fetchCatalog()
  const cached = readCatalog()
  if (cached) {
    if (navigator.onLine && Date.now() - lastCatalogRequest > 60000)
      void fetchCatalog().catch(() => {})
    return cached
  }
  return fetchCatalog()
}
export async function getAttempts(): Promise<PracticeAttempt[]> {
  const owner = studyScope()
  return (await dbPromise).getAllFromIndex('practice_attempts', 'owner', owner)
}
export async function saveAttempt(attempt: PracticeAttempt) {
  return trackLocalWrite(async () => {
    // IndexedDB cannot clone Vue proxies, including nested answer arrays.
    const answer = attempt.answer?.map((item) =>
      Array.isArray(item) ? item.map((value) => value) : item,
    ) as PracticeAttempt['answer']
    const db = await dbPromise
    const existing = await db.get('practice_attempts', [
      attempt.owner,
      attempt.event_id,
    ])
    const hadPrevious =
      !existing &&
      (await db.countFromIndex('practice_attempts', 'owner', attempt.owner)) > 0
    await db.put('practice_attempts', { ...attempt, answer })
    if (!attempt.synced && !existing)
      recordCollection('attempts', attempt.owner, hadPrevious)
    if (!attempt.synced) recordsChanged()
  })
}
export async function syncAttempts() {
  const owner = studyScope()
  if (owner === 'guest') return
  const identityConfig = { headers: recordHeaders('attempts', owner) }
  const failures: unknown[] = []
  for (const attempt of await getAttempts()) {
    if (owner !== studyScope()) return
    if (attempt.synced) continue
    try {
      await post(
        '/learning/attempts',
        {
          event_id: attempt.event_id,
          pid: attempt.pid,
          answer: attempt.answer,
          self_correct: attempt.self_correct,
          answered_at: attempt.answered_at,
        },
        identityConfig,
      )
      await saveAttempt({ ...attempt, synced: true })
    } catch (error) {
      // Retain failed attempts for retry without blocking other history.
      failures.push(error)
    }
  }
  if (owner !== studyScope()) return
  const response = await get<ApiEnvelope<PracticeAttempt[]>>(
    '/learning/attempts',
    undefined,
    identityConfig,
  )
  if (owner !== studyScope()) return
  const db = await dbPromise
  const tx = db.transaction('practice_attempts', 'readwrite')
  for (const attempt of response.data.data) {
    const local = (await tx.store.get([owner, attempt.event_id])) as
      | PracticeAttempt
      | undefined
    // Preserve the original answer needed to retry an unacknowledged upload.
    if (local && !local.synced) continue
    await tx.store.put({
      ...attempt,
      answered_at: Number(attempt.answered_at),
      owner,
      synced: true,
    })
  }
  await tx.done
  recordsChanged()
  if (failures.length) throw failures[0]
}
