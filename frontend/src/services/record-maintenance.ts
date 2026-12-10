import { get, type ApiEnvelope } from '@/api/api'
import { dbPromise, scopedKey, studyScope } from '@/idb/idb'
import {
  migrateStudyQueue,
  recordsChanged,
  type PendingChange,
} from './study-changes'
import { annotationVersion } from './annotations'

export const cloudRecordKinds = [
  'progress',
  'wrong',
  'attempts',
  'annotations',
] as const
export type CloudRecordKind = (typeof cloudRecordKinds)[number]
export type LocalRecordKind = CloudRecordKind | 'reading' | 'cache'
export interface RecordReset {
  revision: string
  cleared_at: number
}
export type RecordResets = Record<CloudRecordKind, RecordReset>
const revisionKey = (owner: string) => 'study_record_revisions:' + owner
function readResets(owner: string): Partial<RecordResets> {
  try {
    const value = JSON.parse(localStorage.getItem(revisionKey(owner)) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value
      : {}
  } catch {
    return {}
  }
}
export function recordHeaders(kind: CloudRecordKind, owner = studyScope()) {
  return {
    'X-Study-User': owner,
    'X-Study-Revision': readResets(owner)[kind]?.revision || '0',
  }
}
export async function discardLocalRecords(
  kinds: LocalRecordKind[],
  owner: string,
) {
  const selected = new Set(kinds)
  await migrateStudyQueue(owner)
  const db = await dbPromise
  const tx = db.transaction(
    [
      'user_progress',
      'star_questions',
      'practice_attempts',
      'study_sync',
      'questions',
    ],
    'readwrite',
  )
  const clearedQueueKinds = new Set<string>()
  for (const kind of ['progress', 'wrong'] as const) {
    if (!selected.has(kind)) continue
    const store = tx.objectStore(
      kind === 'progress' ? 'user_progress' : 'star_questions',
    )
    await store.delete(
      scopedKey(kind === 'progress' ? 'progress' : 'wrong', owner),
    )
    clearedQueueKinds.add(kind === 'wrong' ? 'star' : 'progress')
  }
  if (selected.has('attempts')) {
    let cursor = await tx
      .objectStore('practice_attempts')
      .index('owner')
      .openCursor(owner)
    while (cursor) {
      await cursor.delete()
      cursor = await cursor.continue()
    }
  }
  const state: { pending: PendingChange[] } = await tx
    .objectStore('study_sync')
    .get(owner)
  state.pending = state.pending.filter(
    (item) => !clearedQueueKinds.has(item.kind),
  )
  await tx.objectStore('study_sync').put(state, owner)
  if (selected.has('cache')) await tx.objectStore('questions').clear()
  await tx.done
  if (selected.has('annotations')) {
    localStorage.removeItem('recitation_annotations:' + owner)
    annotationVersion.value++
  }
  if (selected.has('reading')) {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(`reading_session_v1:${owner}:`))
        localStorage.removeItem(key)
    if (owner === 'guest')
      for (const key of [
        'user_setting',
        'view_user_setting',
        'view_render_mode',
      ])
        localStorage.removeItem(key)
  }
  if (selected.has('cache')) {
    localStorage.removeItem('question_catalog')
    localStorage.removeItem('question_info_v1')
  }
  recordsChanged()
}
export async function applyRecordResets(owner: string, resets: RecordResets) {
  if (owner !== studyScope()) throw new Error('账号已切换，请重试')
  const previous = readResets(owner)
  const changed: CloudRecordKind[] = []
  for (const kind of cloudRecordKinds) {
    const reset = resets?.[kind]
    if (
      !reset ||
      typeof reset.revision !== 'string' ||
      !Number.isSafeInteger(reset.cleared_at) ||
      reset.cleared_at < 0 ||
      (reset.revision !== '0' &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          reset.revision,
        ))
    )
      throw new Error('清理版本信息不完整')
    if (
      reset.revision === '0' &&
      previous[kind]?.revision &&
      previous[kind].revision !== '0'
    )
      throw new Error(
        '云端清理版本发生回退，本机记录已保留，请联系管理员检查数据库恢复状态',
      )
    if (reset.revision !== (previous[kind]?.revision || '0')) changed.push(kind)
  }
  // Validate the entire snapshot before any destructive local operation.
  if (changed.length) await discardLocalRecords(changed, owner)
  localStorage.setItem(revisionKey(owner), JSON.stringify(resets))
}
export async function refreshRecordResets(owner: string) {
  const response = await get<ApiEnvelope<RecordResets>>(
    '/user/record-resets',
    undefined,
    { headers: { 'X-Study-User': owner } },
  )
  await applyRecordResets(owner, response.data.data)
}
