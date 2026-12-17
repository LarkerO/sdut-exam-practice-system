<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { get, type ApiEnvelope } from '@/api/api'
import { useAuthStore } from '@/stores/auth'
import { useCardStore } from '@/stores/card'

const auth = useAuthStore()
const cards = useCardStore()
const configured = ref(false)
const loading = ref(true)
const frameLoading = ref(true)
const frameKey = ref(0)
const frame = ref<HTMLIFrameElement | null>(null)
const finishing = ref(false)
const error = ref('')

const loginUrl = computed(() => {
  const returnTo = location.pathname.startsWith('/auth/')
    ? '/'
    : location.pathname + location.search
  return '/api/auth/login?return_to=' + encodeURIComponent(returnTo)
})

function reloadFrame() {
  error.value = ''
  frameLoading.value = true
  frameKey.value += 1
}

async function handleMessage(event: MessageEvent) {
  if (
    event.origin !== location.origin ||
    !frame.value ||
    event.source !== frame.value.contentWindow ||
    finishing.value
  )
    return
  if (event.data?.type === 'sdut-auth-redirect') {
    auth.startLogin()
    return
  }
  if (event.data?.type !== 'sdut-auth-ready') return
  finishing.value = true
  try {
    await auth.finishLogin()
    cards.closeAllCard()
  } catch {
    error.value = '未能完成登录，请点击右上角「直接跳转」重新登录。'
  } finally {
    finishing.value = false
  }
}

onMounted(async () => {
  window.addEventListener('message', handleMessage)
  try {
    configured.value = (
      await get<ApiEnvelope<{ configured: boolean }>>('/auth/config')
    ).data.data.configured
  } catch {
    error.value = '暂时无法连接登录服务，请稍后重试'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('message', handleMessage)
})
</script>

<template>
  <section
    class="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) text-(--color-base) shadow-(--box-shadow-diverge)"
    role="dialog"
    aria-modal="true"
    aria-labelledby="login-title"
  >
    <header
      class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-(--border-color-base) bg-(--color-surface-1) px-4 py-2.5"
    >
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-log-in" class="h-4 w-4 text-(--color-primary)" />
        <h2 id="login-title" class="text-sm font-semibold">磨磨号登录</h2>
      </div>
      <div class="flex items-center gap-1.5">
        <UButton
          v-if="configured"
          size="xs"
          color="neutral"
          variant="ghost"
          icon="i-lucide-refresh-cw"
          aria-label="刷新登录页"
          :disabled="finishing"
          @click="reloadFrame"
        />
        <UButton
          v-if="configured"
          size="xs"
          color="neutral"
          variant="outline"
          icon="i-lucide-external-link"
          :disabled="finishing"
          @click="auth.startLogin()"
        >
          直接跳转
        </UButton>
        <UButton
          size="xs"
          color="neutral"
          variant="ghost"
          icon="i-lucide-x"
          aria-label="关闭登录面板"
          @click="cards.closeAllCard()"
        />
      </div>
    </header>

    <div class="relative min-h-0 flex-1 bg-(--color-surface-0)">
      <div
        v-if="loading || (configured && frameLoading && !error)"
        class="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-(--color-surface-0) text-xs text-(--color-base--subtle)"
      >
        <span class="login-spinner material-icons">autorenew</span>
        <span>正在加载磨磨号登录页面…</span>
      </div>

      <div
        v-if="!loading && (!configured || error)"
        class="flex h-full flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <p class="max-w-sm text-sm text-(--color-base--subtle)">
          {{ error || '磨磨号暂未开放，请先使用访客模式学习。' }}
        </p>
        <UButton
          color="neutral"
          variant="outline"
          @click="cards.closeAllCard()"
        >
          继续以访客身份学习
        </UButton>
      </div>

      <iframe
        v-else-if="configured"
        ref="frame"
        :key="frameKey"
        :src="loginUrl"
        title="磨磨号登录"
        class="h-full w-full border-0"
        allow="clipboard-write"
        @load="frameLoading = false"
      />
    </div>

    <footer
      v-if="configured"
      class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-(--border-color-base) bg-(--color-surface-1) px-4 py-1.5 text-xs text-(--color-base--subtle)"
    >
      <span
        >如页面无法内嵌显示或受浏览器 Cookie
        限制，请点击右上角「直接跳转」。</span
      >
      <button
        type="button"
        class="text-(--color-primary) hover:underline"
        @click="cards.closeAllCard()"
      >
        继续访客学习
      </button>
    </footer>
  </section>
</template>

<style scoped>
@keyframes login-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.login-spinner {
  font-size: 36px;
  color: var(--color-base--subtle);
  animation: login-spin 650ms linear infinite;
  user-select: none;
}
</style>
