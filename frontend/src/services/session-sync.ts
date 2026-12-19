import { post, type ApiEnvelope } from '@/api/api'
import { dbPromise, studyScope } from '@/idb/idb'
import { createEventId } from '@/utils/uuid'
import { recordHeaders } from './record-maintenance'
import { recordsChanged, sessionWriteVersion } from './study-changes'
import {
  getPracticeSessions,
  practiceWriteVersion,
  type PracticeSession,
} from './practice-sessions'
import {
  getViewSessions,
  normalizeViewSession,
  readingWriteVersion,
  storeViewHistory,
  type ViewSession,
} from './view-sessions'

type Session = PracticeSession | ViewSession
type Kind = 'attempts' | 'reading'
interface Entry {
  id: string
  version: string
}
interface Remote {
  version: string
  payload: Session
}

function stamp(item: Session) {
  return 'updatedAt' in item ? item.updatedAt : (item.writeVersion ?? 0)
}
function dirty(item: Session) {
  return item.cloud?.local !== stamp(item)
}

export async function syncSessions(owner: string, kind: Kind) {
  if (owner === 'guest' || owner !== studyScope()) return
  const headers = recordHeaders(kind, owner)
  const epoch = kind === 'attempts' ? practiceWriteVersion : readingWriteVersion
  const revision = epoch(owner)
  function check() {
    if (studyScope() !== owner || epoch(owner) !== revision)
      throw new Error('账号或记录版本已变化')
  }
  async function request<T>(data: Record<string, unknown>) {
    check()
    const response = await post<ApiEnvelope<T>>(
      '/learning/sessions',
      { kind, ...data },
      { headers },
    )
    check()
    return response.data.data
  }
  const manifest = await request<Entry[]>({ action: 'list' })
  const versions = new Map(manifest.map((row) => [row.id, row.version]))
  const local: Session[] =
    kind === 'attempts' ? await getPracticeSessions() : getViewSessions(owner)
  check()

  // Re-read in the write transaction. The user may have continued working
  // during the request, even while this tab holds the account sync lock.
  async function apply(
    id: string,
    version: string,
    sent?: Session,
    incoming?: Session,
  ) {
    check()
    if (kind === 'reading') {
      const list = getViewSessions(owner)
      const current = list.find((item) => item.id === id)
      if (sent) {
        if (!current) return
        current.cloud = { version, local: stamp(sent) }
        storeViewHistory(owner, list)
        return
      }
      const item = normalizeViewSession(incoming, owner)
      if (!item || item.id !== id) throw new Error('背题记录格式无效')
      item.revision = revision
      item.cloud = { version, local: item.updatedAt }
      if (current && dirty(current)) {
        if (current.updatedAt >= item.updatedAt) {
          item.config = current.config
          item.index = current.index
          item.totalQuestions = current.totalQuestions
        }
        item.elapsed = Math.max(item.elapsed, current.elapsed)
        item.viewedPids = [
          ...new Set([...item.viewedPids, ...current.viewedPids]),
        ]
        item.updatedAt = Math.max(current.updatedAt, item.updatedAt) + 1
        sessionWriteVersion.value++
      }
      storeViewHistory(owner, [item, ...list.filter((row) => row.id !== id)])
      return
    }
    const tx = (await dbPromise).transaction('practice_sessions', 'readwrite')
    const current = (await tx.store.get([owner, id])) as
      | PracticeSession
      | undefined
    check()
    if (sent) {
      if (current) {
        current.cloud = { version, local: stamp(sent) }
        await tx.store.put(current)
      }
    } else {
      if (
        !incoming ||
        !('mode' in incoming) ||
        incoming.id !== id ||
        incoming.owner !== owner
      )
        throw new Error('刷题记录格式无效')
      if (
        current &&
        dirty(current) &&
        JSON.stringify([
          current.answers,
          current.draft,
          current.drafts,
          current.results,
          current.submittedAt,
        ]) !==
          JSON.stringify([
            incoming.answers,
            incoming.draft,
            incoming.drafts,
            incoming.results,
            incoming.submittedAt,
          ])
      ) {
        await tx.store.put({
          ...current,
          id: createEventId(),
          cloud: undefined,
          conflictCopy: true,
        })
        sessionWriteVersion.value++
      }
      const writeVersion = (current?.writeVersion ?? 0) + 1
      await tx.store.put({
        ...incoming,
        revision,
        writeVersion,
        cloud: { version, local: writeVersion },
      })
    }
    await tx.done
    if (!sent) recordsChanged()
  }

  let failed = false
  function handleFailure(error: unknown) {
    // Skip a single invalid or oversized snapshot, but stop on network errors.
    if (
      error instanceof Error &&
      'response' in error &&
      [400, 413].includes((error.response as { status?: number })?.status ?? 0)
    ) {
      failed = true
      return
    }
    throw error
  }
  async function pull(id: string) {
    const row = await request<Remote>({ action: 'read', id })
    await apply(id, row.version, undefined, row.payload)
  }
  for (const item of local) {
    check()
    const { id, cloud, revision: _revision, ...rest } = item
    const version = versions.get(id)
    versions.delete(id)
    try {
      if (!dirty(item)) {
        if (!version) continue
        if (cloud?.version !== version) await pull(id)
        continue
      }
      const result = await request<{ version?: string; conflict?: boolean }>({
        action: 'write',
        id,
        base: cloud?.version,
        payload: { ...rest, id },
      })
      if (result.conflict) await pull(id)
      else if (result.version) await apply(id, result.version, item)
      else throw new Error('记录未保存')
    } catch (error) {
      handleFailure(error)
    }
  }
  for (const id of versions.keys()) {
    check()
    try {
      await pull(id)
    } catch (error) {
      handleFailure(error)
    }
  }
  if (failed) throw new Error('部分学习记录未同步')
}
