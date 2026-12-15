<script setup lang="ts">
import QrScanOverlay from './QrScanOverlay.vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useCardStore } from '@/stores/card'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import { qrLoginRequest, QrLoginError } from '@/services/qr-login'

const cards = useCardStore()
const user = useUserStore()
const auth = useAuthStore()
const owner = studyScope()
const video = ref<HTMLVideoElement | null>(null)
const phase = ref<
  | 'starting'
  | 'scanning'
  | 'checking'
  | 'confirm'
  | 'success'
  | 'cancelled'
  | 'error'
>('starting')
const message = ref('')
const reauthenticate = ref(false)
const busy = ref(false)
const now = ref(Date.now())
const expiresAt = ref(0)
const expired = computed(
  () => phase.value === 'confirm' && now.value >= expiresAt.value,
)
let stream: MediaStream | undefined
let frame: number | undefined
let clock: ReturnType<typeof setInterval>
let generation = 0
let disposed = false
let challenge = ''
let lastFrame = 0

function stopCamera() {
  if (frame !== undefined) cancelAnimationFrame(frame)
  frame = undefined
  stream?.getTracks().forEach((track) => track.stop())
  stream = undefined
  if (video.value) video.value.srcObject = null
}
function fail(cause: unknown) {
  stopCamera()
  phase.value = 'error'
  reauthenticate.value = cause instanceof QrLoginError && cause.reauthenticate
  message.value =
    cause instanceof QrLoginError
      ? cause.message
      : '无法完成扫码，请检查网络并重试'
}
async function recognized(raw: string, version: number) {
  stopCamera()
  phase.value = 'checking'
  try {
    // Only APP_AUTH JSON is accepted. Never navigate to or fetch scanned URLs.
    let code: { scene?: string }
    try {
      code = JSON.parse(raw)
    } catch {
      throw new QrLoginError('请扫描磨磨号登录页面上的二维码')
    }
    if (raw.length > 4096 || code?.scene !== 'APP_AUTH')
      throw new QrLoginError('请扫描磨磨号登录页面上的二维码')
    const result = await qrLoginRequest<{
      challenge: string
      expiresIn: number
    }>('scan', { qrcode: raw })
    if (disposed || version !== generation || owner !== studyScope()) return
    challenge = result.challenge
    expiresAt.value = Date.now() + result.expiresIn * 1000
    now.value = Date.now()
    phase.value = 'confirm'
  } catch (cause) {
    if (!disposed && version === generation) fail(cause)
  }
}
async function start() {
  if (busy.value) return
  const version = ++generation
  stopCamera()
  challenge = ''
  phase.value = 'starting'
  message.value = ''
  reauthenticate.value = false
  try {
    const config = await qrLoginRequest<{
      configured: boolean
      ready: boolean
    }>('config')
    if (disposed || version !== generation) return
    if (!config.configured)
      throw new QrLoginError('扫码登录尚未配置，请联系管理员')
    if (!config.ready)
      throw new QrLoginError('请重新登录磨磨号以开启扫码授权', true)
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
      throw new QrLoginError('摄像头扫描需要使用 HTTPS 或本机地址访问')
    const { default: jsQR } = await import('jsqr')
    if (disposed || version !== generation) return
    const acquired = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' } },
    })
    if (disposed || version !== generation) {
      acquired.getTracks().forEach((track) => track.stop())
      return
    }
    stream = acquired
    phase.value = 'scanning'
    await nextTick()
    if (!video.value || disposed || version !== generation) {
      stopCamera()
      return
    }
    video.value.srcObject = acquired
    await video.value.play()
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) throw new QrLoginError('当前浏览器无法读取摄像头画面')
    const scan = (time: number) => {
      if (disposed || version !== generation || phase.value !== 'scanning')
        return
      try {
        const source = video.value
        if (
          source &&
          source.readyState >= 2 &&
          source.videoWidth &&
          time - lastFrame > 200
        ) {
          lastFrame = time
          // Decode the same centered crop shown by object-cover, so a code
          // outside the visible card cannot unexpectedly trigger a login.
          const aspect = source.clientWidth / source.clientHeight
          if (!Number.isFinite(aspect) || aspect <= 0) {
            frame = requestAnimationFrame(scan)
            return
          }
          const cropWidth = Math.min(
            source.videoWidth,
            source.videoHeight * aspect,
          )
          const cropHeight = cropWidth / aspect
          canvas.width = Math.min(Math.round(cropWidth), 640)
          canvas.height = Math.max(1, Math.round(canvas.width / aspect))
          context.drawImage(
            source,
            (source.videoWidth - cropWidth) / 2,
            (source.videoHeight - cropHeight) / 2,
            cropWidth,
            cropHeight,
            0,
            0,
            canvas.width,
            canvas.height,
          )
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
          const result = jsQR(pixels.data, pixels.width, pixels.height, {
            inversionAttempts: 'attemptBoth',
          })
          if (result?.data) {
            void recognized(result.data, version)
            return
          }
        }
        frame = requestAnimationFrame(scan)
      } catch {
        fail(new QrLoginError('无法读取摄像头画面，请重新扫描'))
      }
    }
    frame = requestAnimationFrame(scan)
  } catch (cause) {
    if (disposed || version !== generation) return
    if (
      cause instanceof DOMException &&
      ['NotAllowedError', 'SecurityError'].includes(cause.name)
    )
      fail(new QrLoginError('无法访问摄像头，请允许本站使用摄像头后重试'))
    else if (cause instanceof DOMException && cause.name === 'NotFoundError')
      fail(new QrLoginError('未找到可用摄像头，请使用带摄像头的设备'))
    else fail(cause)
  }
}
async function decide(action: 'confirm' | 'cancel') {
  if (busy.value || expired.value || !challenge || owner !== studyScope())
    return
  busy.value = true
  const pending = challenge
  challenge = ''
  try {
    await qrLoginRequest(action, { challenge: pending })
    if (!disposed) phase.value = action === 'confirm' ? 'success' : 'cancelled'
  } catch (cause) {
    if (!disposed) fail(cause)
  } finally {
    busy.value = false
  }
}
async function close() {
  if (busy.value) return
  if (phase.value === 'confirm' && challenge && !expired.value)
    await decide('cancel')
  cards.showQrScanner = false
}
function visibility() {
  if (document.hidden && ['starting', 'scanning'].includes(phase.value)) {
    generation++
    fail(new QrLoginError('摄像头已暂停，请回到页面后重新扫描'))
  }
}
watch(studyRecordVersion, () => {
  if (owner !== studyScope() || !user.login.isLogged)
    cards.showQrScanner = false
})
onMounted(() => {
  document.addEventListener('visibilitychange', visibility)
  clock = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  void start()
})
onBeforeUnmount(() => {
  disposed = true
  generation++
  stopCamera()
  clearInterval(clock)
  document.removeEventListener('visibilitychange', visibility)
})
</script>

<template>
  <section
    class="absolute inset-0 z-40 isolate flex min-h-0 flex-col overflow-hidden bg-(--color-surface-0) text-(--color-base)"
    aria-labelledby="qr-login-title"
  >
    <header
      class="flex shrink-0 items-center justify-between px-4 py-3"
      :class="
        phase === 'scanning'
          ? 'absolute inset-x-0 top-0 z-20 text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.85)]'
          : 'border-b border-(--border-color-base)'
      "
    >
      <h2 id="qr-login-title" class="font-semibold">扫码登录</h2>
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-x"
        aria-label="关闭扫码登录，返回题目"
        :class="
          phase === 'scanning'
            ? 'text-white drop-shadow-[0_2px_6px_rgb(0_0_0/0.85)] hover:bg-white/15'
            : ''
        "
        :disabled="busy"
        @click="close"
      />
    </header>
    <template v-if="phase === 'scanning'">
      <video
        ref="video"
        autoplay
        muted
        playsinline
        class="absolute inset-0 h-full w-full object-cover"
        aria-label="二维码扫描摄像头预览"
      />
      <QrScanOverlay />
      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 z-20 space-y-2 px-5 pb-6 pt-5 text-center text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.85)]"
      >
        <p class="text-sm font-medium">请扫描磨磨号登录二维码</p>
        <p class="text-xs">扫描后自动解析</p>
      </div>
    </template>
    <div
      v-else
      class="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto p-5"
    >
      <template v-if="phase === 'starting' || phase === 'checking'">
        <UIcon
          name="i-lucide-loader-circle"
          class="size-7 animate-spin text-(--color-primary)"
          aria-hidden="true"
        />
        <p role="status">
          {{ phase === 'starting' ? '正在开启摄像头' : '正在识别登录请求' }}
        </p>
      </template>
      <template v-else-if="phase === 'confirm'">
        <UIcon
          name="i-lucide-monitor-smartphone"
          class="size-10 text-(--color-primary)"
        />
        <h3 class="text-lg font-semibold">
          {{ expired ? '二维码已过期' : '确认登录另一台设备？' }}
        </h3>
        <p
          data-typography="preserve"
          class="max-w-md text-center text-sm leading-7"
        >
          {{
            expired
              ? '请刷新待登录设备上的二维码，然后重新扫描。'
              : `将使用当前磨磨号 ${user.profile.account_label || user.profile.nick} 登录显示此二维码的设备。请仅确认由你本人发起的登录请求。`
          }}
        </p>
        <div v-if="!expired" class="mt-2 grid w-full max-w-sm gap-3">
          <UButton
            size="lg"
            class="min-h-12 w-full justify-center text-base"
            :loading="busy"
            :disabled="busy"
            @click="decide('confirm')"
            >确认登录</UButton
          >
          <UButton
            size="lg"
            class="min-h-12 w-full justify-center text-base"
            color="neutral"
            variant="outline"
            :disabled="busy"
            @click="decide('cancel')"
            >取消登录</UButton
          >
        </div>
        <UButton v-else @click="start">重新扫描</UButton>
      </template>
      <template v-else-if="phase === 'success' || phase === 'cancelled'">
        <UIcon
          :name="
            phase === 'success' ? 'i-lucide-circle-check' : 'i-lucide-circle-x'
          "
          class="size-10 text-(--color-primary)"
        />
        <p role="status">
          {{
            phase === 'success'
              ? '已确认登录，请在另一台设备继续操作'
              : '已取消本次登录'
          }}
        </p>
        <div class="flex gap-3">
          <UButton color="neutral" variant="outline" @click="start"
            >继续扫码</UButton
          ><UButton @click="close">返回题目</UButton>
        </div>
      </template>
      <template v-else-if="phase === 'error'">
        <p role="alert" class="max-w-md text-center text-sm leading-7">
          {{ message }}
        </p>
        <UButton v-if="reauthenticate" @click="auth.startLogin()"
          >重新登录磨磨号</UButton
        >
        <UButton v-else @click="start">重新扫描</UButton>
      </template>
    </div>
  </section>
</template>
