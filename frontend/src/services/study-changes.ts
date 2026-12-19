import { ref } from 'vue'
import { dbPromise, scopedKey, studyScope } from '@/idb/idb'
import type { ProgressData } from '@/idb/user_progress.db'
import { createEventId } from '@/utils/uuid'
import { trackLocalWrite } from './local-writes'
import { recordCollection } from './collection-ledger'

export type RecordKind = 'progress' | 'star' | 'favorite'
export interface PendingChange {
  id: string
  kind: RecordKind
  pid: string
  remove: boolean
}
interface SyncData {
  pending: PendingChange[]
  favoritesSeparated?: boolean
}

export const studyRecordVersion = ref(0)
const channel =
  typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('study-records')
    : null
channel?.addEventListener('message', () => {
  studyRecordVersion.value++
})
export const sessionWriteVersion = ref(0)

export function recordsChanged() {
  studyRecordVersion.value++
  channel?.postMessage('changed')
}

const migratedOwners = new Set<string>()
export function resetStudyQueueCache(owner?: string) {
  if (owner) migratedOwners.delete(owner)
  else migratedOwners.clear()
}

// Import the old queue once. Keep it until the IndexedDB transaction commits.
export async function migrateStudyQueue(owner = studyScope()) {
  const legacyKey = 'study_pending:' + owner
  if (migratedOwners.has(owner) && !localStorage.getItem(legacyKey)) return
  const db = await dbPromise
  if (!localStorage.getItem(legacyKey)) {
    const existingState = (await db.get('study_sync', owner)) as
      | SyncData
      | undefined
    if (existingState?.favoritesSeparated) {
      migratedOwners.add(owner)
      return
    }
  }
  const tx = db.transaction(['study_sync', 'star_questions'], 'readwrite')
  const sync = tx.objectStore('study_sync')
  const state: SyncData = (await sync.get(owner)) || {
    pending: JSON.parse(localStorage.getItem(legacyKey) || '[]'),
  }
  if (!state.favoritesSeparated) {
    const folderName = scopedKey('favorite', owner)
    const legacy = await tx
      .objectStore('star_questions')
      .get(scopedKey('wrong', owner))
    const existing = await tx.objectStore('star_questions').get(folderName)
    const items: ProgressData[] = existing?.items || legacy?.items || []
    await tx.objectStore('star_questions').put({ folderName, items })
    // The server also copies its old collection. Carry over offline removals
    // so that its snapshot cannot restore a favorite already removed locally.
    for (const change of [...state.pending])
      if (
        change.kind === 'star' &&
        change.remove &&
        !state.pending.some(
          (pending) =>
            pending.kind === 'favorite' && pending.pid === change.pid,
        )
      )
        state.pending.push({ ...change, id: createEventId(), kind: 'favorite' })
    for (const item of items)
      if (
        !state.pending.some(
          (change) => change.kind === 'favorite' && change.pid === item.pid,
        )
      )
        state.pending.push({
          id: createEventId(),
          kind: 'favorite',
          pid: item.pid,
          remove: false,
        })
    state.favoritesSeparated = true
  }
  await sync.put(state, owner)
  await tx.done
  localStorage.removeItem(legacyKey)
  migratedOwners.add(owner)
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
    const key = scopedKey(
      kind === 'progress'
        ? 'progress'
        : kind === 'favorite'
          ? 'favorite'
          : 'wrong',
      owner,
    )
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
        kind === 'star' ? 'wrong' : kind,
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
  const key = scopedKey(
    kind === 'progress'
      ? 'progress'
      : kind === 'favorite'
        ? 'favorite'
        : 'wrong',
    owner,
  )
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
