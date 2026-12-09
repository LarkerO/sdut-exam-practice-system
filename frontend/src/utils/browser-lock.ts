import { dbPromise } from '@/idb/idb'
import { createEventId } from './uuid'

interface Lease {
  id: string
  expires: number
}

export async function withBrowserLock<T>(
  name: string,
  task: () => Promise<T>,
): Promise<T> {
  if (navigator.locks) return navigator.locks.request(name, task)
  // Web Locks require HTTPS. Use a renewable IndexedDB lease on HTTP too.
  const db = await dbPromise
  const id = createEventId()
  const deadline = Date.now() + 30000
  while (true) {
    const tx = db.transaction('browser_locks', 'readwrite')
    const current: Lease | undefined = await tx.store.get(name)
    const acquired = !current || current.expires < Date.now()
    if (acquired) await tx.store.put({ id, expires: Date.now() + 60000 }, name)
    await tx.done
    if (acquired) break
    if (Date.now() > deadline) throw new Error('其他页面正在同步，请稍后重试')
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  const renew = setInterval(() => {
    void (async () => {
      const tx = db.transaction('browser_locks', 'readwrite')
      const current: Lease | undefined = await tx.store.get(name)
      if (current?.id === id)
        await tx.store.put({ id, expires: Date.now() + 60000 }, name)
      await tx.done
    })().catch(() => {})
  }, 10000)
  try {
    return await task()
  } finally {
    clearInterval(renew)
    const tx = db.transaction('browser_locks', 'readwrite')
    const current: Lease | undefined = await tx.store.get(name)
    if (current?.id === id) await tx.store.delete(name)
    await tx.done
  }
}
