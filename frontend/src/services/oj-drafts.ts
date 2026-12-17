import { dbPromise, studyScope } from '@/idb/idb'
import { trackLocalWrite } from './local-writes'

export interface OjDraftScope {
  owner?: string
  subject: number
  questionCode: string
  revision: number
  sessionId: string
}

export interface OjDraft {
  key: string
  owner: string
  subject: number
  questionCode: string
  revision: number
  sessionId: string
  code: string
  pendingSubmissionId?: string | null
  updatedAt: number
}

export function ojDraftKey(scope: OjDraftScope): string {
  const owner = scope.owner ?? studyScope()
  return `${owner}|${scope.subject}|${scope.questionCode}|${scope.revision}|${scope.sessionId}`
}

export async function getOjDraft(
  scope: OjDraftScope,
): Promise<OjDraft | undefined> {
  try {
    const db = await dbPromise
    return (await db.get('oj_drafts', ojDraftKey(scope))) as OjDraft | undefined
  } catch {
    return undefined
  }
}

export async function saveOjDraft(
  scope: OjDraftScope,
  code: string,
  pendingSubmissionId?: string | null,
): Promise<void> {
  const owner = scope.owner ?? studyScope()
  const key = ojDraftKey({ ...scope, owner })
  await trackLocalWrite(async () => {
    const db = await dbPromise
    const existing = (await db.get('oj_drafts', key)) as OjDraft | undefined
    const nextPending =
      pendingSubmissionId === undefined
        ? (existing?.pendingSubmissionId ?? null)
        : pendingSubmissionId
    if (!code && !nextPending) {
      if (existing) await db.delete('oj_drafts', key)
      return
    }
    const record: OjDraft = {
      key,
      owner,
      subject: scope.subject,
      questionCode: scope.questionCode,
      revision: scope.revision,
      sessionId: scope.sessionId,
      code,
      pendingSubmissionId: nextPending,
      updatedAt: Date.now(),
    }
    await db.put('oj_drafts', record)
  })
}

export async function setOjPendingSubmission(
  scope: OjDraftScope,
  submissionId: string | null,
): Promise<void> {
  const owner = scope.owner ?? studyScope()
  const key = ojDraftKey({ ...scope, owner })
  await trackLocalWrite(async () => {
    const db = await dbPromise
    const existing = (await db.get('oj_drafts', key)) as OjDraft | undefined
    if (!existing && !submissionId) return
    if (existing && !existing.code && !submissionId) {
      await db.delete('oj_drafts', key)
      return
    }
    const record: OjDraft = {
      key,
      owner,
      subject: scope.subject,
      questionCode: scope.questionCode,
      revision: scope.revision,
      sessionId: scope.sessionId,
      code: existing?.code ?? '',
      pendingSubmissionId: submissionId,
      updatedAt: Date.now(),
    }
    await db.put('oj_drafts', record)
  })
}

export async function clearOjDraft(scope: OjDraftScope): Promise<void> {
  const key = ojDraftKey(scope)
  await trackLocalWrite(async () => {
    const db = await dbPromise
    await db.delete('oj_drafts', key)
  })
}

export async function countOjDrafts(owner = studyScope()): Promise<number> {
  try {
    const db = await dbPromise
    return await db.countFromIndex('oj_drafts', 'owner', owner)
  } catch {
    return 0
  }
}

export async function clearAllOjDrafts(owner = studyScope()): Promise<number> {
  let removed = 0
  await trackLocalWrite(async () => {
    const db = await dbPromise
    const tx = db.transaction('oj_drafts', 'readwrite')
    let cursor = await tx.store.index('owner').openCursor(owner)
    while (cursor) {
      await cursor.delete()
      removed += 1
      cursor = await cursor.continue()
    }
    await tx.done
  })
  return removed
}
