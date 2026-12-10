import { ref } from 'vue'
import { dbPromise, scopedKey, studyScope } from '@/idb/idb'
import type { ProgressData } from '@/idb/user_progress.db'
import { createEventId } from '@/utils/uuid'
import { trackLocalWrite } from './local-writes'
import { recordCollection } from './collection-ledger'

export type RecordKind = 'progress' | 'star'
export interface PendingChange {
  id: string
  kind: RecordKind
  pid: string
  remove: boolean
}
interface SyncData {
  pending: PendingChange[]
}

export const studyRecordVersion = ref(0)
const channel =
  typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('study-records')
    : null
channel?.addEventListener('message', () => {
  studyRecordVersion.value++
})
export function recordsChanged() {
  studyRecordVersion.value++
  channel?.postMessage('changed')
}

// Import the old queue once. Keep it until the IndexedDB transaction commits.
export async function migrateStudyQueue(owner = studyScope()) {
  const legacyKey = 'study_pending:' + owner
  const db = await dbPromise
  const tx = db.transaction('study_sync', 'readwrite')
  if (!(await tx.store.get(owner))) {
    const pending: PendingChange[] = JSON.parse(
      localStorage.getItem(legacyKey) || '[]',
    )
    await tx.store.put({ pending } satisfies SyncData, owner)
  }
  await tx.done
  localStorage.removeItem(legacyKey)
}

export async function pendingChanges(owner: string): Promise<PendingChange[]> {
  await migrateStudyQueue(owner)
  const data: SyncData = await (await dbPromise).get('study_sync', owner)
  return data.pending
}

export async function changeStudyRecord(
  kind: RecordKind,
  pid: string,
  record: ProgressData | undefined,
  owner = studyScope(),
) {
  return trackLocalWrite(async () => {
    await migrateStudyQueue(owner)
    const db = await dbPromise
    const storeName = kind === 'progress' ? 'user_progress' : 'star_questions'
    const key = scopedKey(kind === 'progress' ? 'progress' : 'wrong', owner)
    const tx = db.transaction([storeName, 'study_sync'], 'readwrite')
    const store = tx.objectStore(storeName)
    const stored = await store.get(key)
    const items: ProgressData[] =
      kind === 'progress' ? stored || [] : stored?.items || []
    const next = items.filter((item) => item.pid !== pid)
    if (record)
      next.push(items.find((item) => item.pid === pid) || { ...record })
    const state: SyncData = await tx.objectStore('study_sync').get(owner)
    state.pending = [
      ...state.pending.filter((item) => item.kind !== kind || item.pid !== pid),
      { id: createEventId(), kind, pid, remove: !record },
    ]
    if (kind === 'progress') await store.put(next, key)
    else await store.put({ folderName: key, items: next })
    await tx.objectStore('study_sync').put(state, owner)
    await tx.done
    if (record && !items.some((item) => item.pid === pid))
      recordCollection(
        kind === 'star' ? 'wrong' : 'progress',
        owner,
        items.length > 0,
      )
    recordsChanged()
  })
}

export async function acknowledgeChanges(owner: string, ids: string[]) {
  const tx = (await dbPromise).transaction('study_sync', 'readwrite')
  const state: SyncData = await tx.store.get(owner)
  const sent = new Set(ids)
  state.pending = state.pending.filter((item) => !sent.has(item.id))
  await tx.store.put(state, owner)
  await tx.done
}

export async function mergeStudySnapshot(
  kind: RecordKind,
  owner: string,
  remote: ProgressData[],
) {
  const db = await dbPromise
  const storeName = kind === 'progress' ? 'user_progress' : 'star_questions'
  const key = scopedKey(kind === 'progress' ? 'progress' : 'wrong', owner)
  const tx = db.transaction([storeName, 'study_sync'], 'readwrite')
  const store = tx.objectStore(storeName)
  const stored = await store.get(key)
  const local: ProgressData[] =
    kind === 'progress' ? stored || [] : stored?.items || []
  const state: SyncData = await tx.objectStore('study_sync').get(owner)
  const items = new Map(remote.map((item) => [item.pid, item]))
  const localItems = new Map(local.map((item) => [item.pid, item]))
  for (const change of state.pending.filter((item) => item.kind === kind)) {
    if (change.remove) items.delete(change.pid)
    else if (localItems.has(change.pid))
      items.set(change.pid, localItems.get(change.pid)!)
  }
  const merged = [...items.values()]
  if (kind === 'progress') await store.put(merged, key)
  else await store.put({ folderName: key, items: merged })
  await tx.done
  recordsChanged()
}
