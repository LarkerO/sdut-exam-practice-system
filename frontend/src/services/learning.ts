import { get, post, type ApiEnvelope } from '@/api/api'
import { dbPromise, studyScope } from '@/idb/idb'
import { recordHeaders } from './record-maintenance'
import { recordsChanged } from './study-changes'
import { trackLocalWrite } from './local-writes'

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
export async function getCatalog(): Promise<CatalogQuestion[]> {
  try {
    const response =
      await get<ApiEnvelope<CatalogQuestion[]>>('/question/catalog')
    const catalog: CatalogQuestion[] = response.data.data
    localStorage.setItem('question_catalog', JSON.stringify(catalog))
    return catalog
  } catch (error) {
    const cached = localStorage.getItem('question_catalog')
    if (cached) return JSON.parse(cached)
    throw error
  }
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
    await (await dbPromise).put('practice_attempts', { ...attempt, answer })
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
