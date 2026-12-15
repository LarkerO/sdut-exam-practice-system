import { computed, ref } from 'vue'
import { checkCompatibility, incompatibleClient } from './app-compatibility'
import {
  databaseReloadRequired,
  preparingReload,
  prepareLocalReload,
} from './local-writes'

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
export const offline = ref(!navigator.onLine)
export const updateAvailable = ref(false)
export const controllerChanged = ref(false)
export const checkingUpdate = ref(false)
export const updateCheckMessage = ref('')
export const pwaError = ref('')
export const installed = ref(
  matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true,
)
const installPrompt = ref<InstallPromptEvent | null>(null)
export const canInstall = computed(() => !!installPrompt.value)
export const needsAppUpdate = computed(
  () =>
    updateAvailable.value ||
    incompatibleClient.value ||
    databaseReloadRequired.value,
)
export { preparingReload }
let registration: ServiceWorkerRegistration | undefined
let registering: Promise<void> | undefined
let lastCheck = 0
let active = false

async function withUpdateTimeout<T>(
  task: Promise<T>,
  timeout = 12000,
): Promise<T> {
  let timer: number | undefined
  try {
    return await Promise.race([
      task,
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error('更新检查超时')),
          timeout,
        )
      }),
    ])
  } finally {
    window.clearTimeout(timer)
  }
}

async function ensureRegistration() {
  if (
    registration ||
    !import.meta.env.PROD ||
    !('serviceWorker' in navigator) ||
    !window.isSecureContext
  )
    return
  if (!registering)
    registering = withUpdateTimeout(
      navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      }),
    )
      .then(observeRegistration)
      .finally(() => {
        registering = undefined
      })
  await registering
}

function observeRegistration(value: ServiceWorkerRegistration) {
  registration = value
  const inspect = () => {
    if (value.waiting && value.active) {
      updateAvailable.value = true
      updateCheckMessage.value = ''
      pwaError.value = ''
    }
  }
  const watchInstalling = () => {
    const worker = value.installing
    worker?.addEventListener('statechange', () => {
      inspect()
      if (worker.state === 'redundant' && !value.waiting && !value.installing)
        pwaError.value = '新版本下载未完成，请联网后重新检查更新。'
    })
  }
  inspect()
  watchInstalling()
  value.addEventListener('updatefound', watchInstalling)
}

async function checkWorker() {
  await ensureRegistration()
  const current = registration
  if (!current) return
  if (!current.installing) await withUpdateTimeout(current.update())
  // update() resolves before the install event finishes precaching.
  const worker = current.installing
  if (!worker) return
  let inspect: () => void
  const installed = new Promise<void>((resolve, reject) => {
    inspect = () => {
      if (worker.state === 'redundant') reject(new Error('安装失败'))
      else if (worker.state !== 'installing') resolve()
    }
    worker.addEventListener('statechange', inspect)
    inspect()
  })
  try {
    await withUpdateTimeout(installed, 90000)
  } finally {
    worker.removeEventListener('statechange', inspect!)
  }
}

export async function checkAppUpdate(manual = false) {
  if (
    checkingUpdate.value ||
    offline.value ||
    (!manual && Date.now() - lastCheck < 60000)
  )
    return
  checkingUpdate.value = true
  updateCheckMessage.value = ''
  lastCheck = Date.now()
  pwaError.value = ''
  try {
    // A failed initial registration can be retried without clearing any storage.
    const results = await Promise.allSettled([
      checkCompatibility(),
      checkWorker(),
    ])
    // During first installation a worker can briefly be waiting without a predecessor.
    if (registration?.waiting && registration.active) updateAvailable.value = true
    if (updateAvailable.value) {
      pwaError.value = ''
      if (manual) updateCheckMessage.value = '新版本已准备好。'
    } else if (results.some((result) => result.status === 'rejected')) {
      lastCheck = 0
      pwaError.value = '暂时无法完成更新检查，现有本机记录已保留。'
    } else if (manual && !pwaError.value && !needsAppUpdate.value) {
      updateCheckMessage.value = registration
        ? '当前已是最新版本。'
        : '当前环境不支持应用更新，请刷新网页。'
    }
  } catch {
    pwaError.value = '离线资源准备失败，请联网后重新检查更新。'
  } finally {
    checkingUpdate.value = false
  }
}

export async function installApp() {
  const prompt = installPrompt.value
  if (!prompt) return
  try {
    await prompt.prompt()
    await prompt.userChoice
    installPrompt.value = null
  } catch {
    pwaError.value = '安装未完成，可通过浏览器菜单添加到主屏幕。'
  }
}

export async function applyAppUpdate() {
  if (preparingReload.value) return
  pwaError.value = ''
  try {
    // Complete local writes only; cloud sync may be unavailable or disabled.
    await prepareLocalReload()
    if (databaseReloadRequired.value || controllerChanged.value) {
      location.reload()
      return
    }
    if (!registration?.waiting) {
      if (!registration && incompatibleClient.value) {
        location.reload()
        return
      }
      throw new Error('新版本尚未准备完成，请联网检查更新后重试。')
    }
    const waiting = registration.waiting
    await new Promise<void>((resolve, reject) => {
      const changed = () => {
        clearTimeout(timeout)
        navigator.serviceWorker.removeEventListener('controllerchange', changed)
        resolve()
      }
      const timeout = window.setTimeout(() => {
        navigator.serviceWorker.removeEventListener('controllerchange', changed)
        reject(new Error('更新暂未完成，请重试。'))
      }, 15000)
      navigator.serviceWorker.addEventListener('controllerchange', changed)
      waiting.postMessage({ type: 'SKIP_WAITING' })
    })
    location.reload()
  } catch (error) {
    preparingReload.value = false
    pwaError.value =
      error instanceof Error ? error.message : '更新未完成，请重试。'
  }
}

export function startPwa() {
  if (active) return () => {}
  active = true
  const beforeInstall = (event: Event) => {
    event.preventDefault()
    installPrompt.value = event as InstallPromptEvent
  }
  const appInstalled = () => {
    installed.value = true
    installPrompt.value = null
  }
  const connection = () => {
    offline.value = !navigator.onLine
    if (!offline.value) {
      lastCheck = 0
      void checkAppUpdate()
    }
  }
  const visible = () => {
    if (document.visibilityState === 'visible') void checkAppUpdate()
  }
  let previousController = navigator.serviceWorker?.controller
  const changed = () => {
    if (previousController) {
      // Other windows must explicitly reload after their own writes finish.
      controllerChanged.value = true
      updateAvailable.value = true
    }
    previousController = navigator.serviceWorker.controller
  }
  window.addEventListener('beforeinstallprompt', beforeInstall)
  window.addEventListener('appinstalled', appInstalled)
  window.addEventListener('online', connection)
  window.addEventListener('offline', connection)
  document.addEventListener('visibilitychange', visible)
  if (
    import.meta.env.PROD &&
    'serviceWorker' in navigator &&
    window.isSecureContext
  ) {
    navigator.serviceWorker.addEventListener('controllerchange', changed)
  }
  void checkAppUpdate()
  const timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') void checkAppUpdate()
  }, 5 * 60000)
  return () => {
    active = false
    window.clearInterval(timer)
    window.removeEventListener('beforeinstallprompt', beforeInstall)
    window.removeEventListener('appinstalled', appInstalled)
    window.removeEventListener('online', connection)
    window.removeEventListener('offline', connection)
    document.removeEventListener('visibilitychange', visible)
    navigator.serviceWorker?.removeEventListener('controllerchange', changed)
  }
}
