import { withBrowserLock } from '@/utils/browser-lock'

export interface CollectionMark {
  count: string
  lastCollectedAt: string | null
  legacy: boolean
}
const key = (category: string, owner: string) =>
  `privacy_collection:${category}:${owner}`
export function readCollection(
  category: string,
  owner: string,
): CollectionMark | null {
  try {
    const value = JSON.parse(
      localStorage.getItem(key(category, owner)) || 'null',
    )
    return value &&
      /^\d+$/.test(value.count) &&
      typeof value.lastCollectedAt === 'string' &&
      Number.isFinite(Date.parse(value.lastCollectedAt))
      ? value
      : null
  } catch {
    return null
  }
}
const pending = new Set<Promise<void>>()
// Best effort metadata must never prevent saving the learner's source record.
export function recordCollection(
  category: string,
  owner: string,
  hadPrevious = false,
) {
  const task = withBrowserLock(key(category, owner), async () => {
    const previous = readCollection(category, owner)
    localStorage.setItem(
      key(category, owner),
      JSON.stringify({
        count: String(BigInt(previous?.count || '0') + 1n),
        lastCollectedAt: new Date().toISOString(),
        legacy: previous?.legacy ?? hadPrevious,
      } satisfies CollectionMark),
    )
  })
    .catch(() => {})
    .finally(() => pending.delete(task))
  pending.add(task)
}
export async function flushCollectionMarks() {
  await Promise.all([...pending])
}
