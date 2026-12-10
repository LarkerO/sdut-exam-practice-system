import { ref } from 'vue'

// Independent of IndexedDB so its upgrade callback can also request a safe reload.
export const databaseReloadRequired = ref(false)
export const preparingReload = ref(false)
const pending = new Set<Promise<unknown>>()
let saveFailed = false

export function trackLocalWrite<T>(
  write: () => Promise<T>,
  isSaveFailure: (error: unknown) => boolean = () => true,
): Promise<T> {
  if (databaseReloadRequired.value || preparingReload.value)
    return Promise.reject(new Error('应用正在更新，请稍后重试'))
  const task = write()
  pending.add(task)
  void task.then(
    () => pending.delete(task),
    (error: unknown) => {
      pending.delete(task)
      if (isSaveFailure(error)) saveFailed = true
    },
  )
  return task
}

export async function prepareLocalReload() {
  preparingReload.value = true
  try {
    await Promise.all([...pending])
    if (saveFailed)
      throw new Error(
        '有本机记录保存失败，请先检查存储空间并备份记录，再手动重新打开应用。',
      )
  } catch (error) {
    preparingReload.value = false
    throw error
  }
}
