import { ref } from 'vue'

// Increment only when the API contract changes incompatibly, not on every release.
export const clientProtocol = 1
export const clientBuildId = __APP_BUILD_ID__
export interface AppMeta {
  buildId: string
  apiProtocol: number
  minClientProtocol: number
}
export const incompatibleClient = ref(false)
export const serverMeta = ref<AppMeta | null>(null)

export function requireCompatibleClient() {
  if (incompatibleClient.value)
    throw new Error('应用版本需要更新，本机记录已保留，请更新后重试')
}

export async function checkCompatibility() {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch('/api/app-meta', {
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('暂时无法检查应用版本')
    const result: { code: number; data: AppMeta } = await response.json()
    const meta = result.data
    if (
      result.code !== 200 ||
      !Number.isSafeInteger(meta?.apiProtocol) ||
      !Number.isSafeInteger(meta?.minClientProtocol) ||
      meta.minClientProtocol < 1 ||
      meta.apiProtocol < meta.minClientProtocol
    )
      throw new Error('应用版本信息无效')
    serverMeta.value = meta
    incompatibleClient.value =
      clientProtocol < meta.minClientProtocol ||
      clientProtocol > meta.apiProtocol
  } finally {
    window.clearTimeout(timer)
  }
}
