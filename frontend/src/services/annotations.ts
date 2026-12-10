import { ref } from 'vue'
import { get, post, type ApiEnvelope } from '@/api/api'
import { recordHeaders } from './record-maintenance'
import { studyScope } from '@/idb/idb'
import { recordCollection } from './collection-ledger'

export interface RecitationAnnotation {
  id: string
  entry: string
  start: number
  end: number
  text: string
  kind: 'red' | 'blue' | 'yellow' | 'cloze'
  deleted: boolean
  updated_at: number
  synced?: boolean
}
export const annotationVersion = ref(0)
const key = (owner: string) => 'recitation_annotations:' + owner
window.addEventListener('storage', (event) => {
  if (event.key === key(studyScope())) annotationVersion.value++
})
export function readAnnotations(owner = studyScope()): RecitationAnnotation[] {
  try {
    return JSON.parse(localStorage.getItem(key(owner)) || '[]')
  } catch {
    return []
  }
}
export function saveAnnotation(annotation: RecitationAnnotation) {
  const previous = readAnnotations()
  const items = readAnnotations().filter((item) => item.id !== annotation.id)
  localStorage.setItem(
    key(studyScope()),
    JSON.stringify([...items, { ...annotation, synced: false }]),
  )
  annotationVersion.value++
  if (!annotation.deleted)
    recordCollection('annotations', studyScope(), previous.length > 0)
}
const syncing = new Map<string, Promise<void>>()
export function syncAnnotations(): Promise<void> {
  const owner = studyScope()
  if (owner === 'guest') return Promise.resolve()
  if (syncing.has(owner)) return syncing.get(owner)!
  const task = (async () => {
    const config = { headers: recordHeaders('annotations', owner) }
    const failures: unknown[] = []
    for (const item of readAnnotations(owner).filter((item) => !item.synced)) {
      if (owner !== studyScope()) return
      try {
        await post('/learning/annotations', item, config)
        const items = readAnnotations(owner)
        const current = items.find((value) => value.id === item.id)
        if (current?.updated_at === item.updated_at) current.synced = true
        localStorage.setItem(key(owner), JSON.stringify(items))
      } catch (error) {
        failures.push(error)
      }
    }
    if (owner !== studyScope()) return
    const response = await get<ApiEnvelope<RecitationAnnotation[]>>(
      '/learning/annotations',
      undefined,
      config,
    )
    if (owner !== studyScope()) return
    const items = new Map(readAnnotations(owner).map((item) => [item.id, item]))
    for (const remote of response.data.data) {
      const local = items.get(remote.id)
      if (!local || remote.updated_at > local.updated_at)
        items.set(remote.id, { ...remote, synced: true })
    }
    localStorage.setItem(key(owner), JSON.stringify([...items.values()]))
    annotationVersion.value++
    if (failures.length) throw failures[0]
  })().finally(() => syncing.delete(owner))
  syncing.set(owner, task)
  return task
}
