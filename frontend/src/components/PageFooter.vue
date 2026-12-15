<script lang="ts" setup>
import dayjs from 'dayjs'
import { onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const builtAt = __APP_BUILT_AT__
const route = useRoute()
const showingViews = ref(false)
const views = ref<number>()
let timer: number | undefined
let requestId = 0

async function loadViews(method: 'GET' | 'POST') {
  const id = ++requestId
  try {
    const response = await fetch('/api/app-meta/views', {
      method,
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) return
    const result: { code: number; data: number } = await response.json()
    if (
      id === requestId &&
      result.code === 200 &&
      Number.isSafeInteger(result.data)
    )
      views.value = result.data
  } catch {
    // The footer also renders offline.
  }
}

const opened = loadViews('POST')
let firstPage = true
watch(
  () => route.path,
  (path) => {
    window.clearTimeout(timer)
    showingViews.value = ['/', '/advanced', '/faq'].includes(path)
    if (showingViews.value) {
      if (!firstPage) {
        views.value = undefined
        void opened.then(() => loadViews('GET'))
      }
      timer = window.setTimeout(() => (showingViews.value = false), 7500)
    }
    firstPage = false
  },
  { immediate: true },
)
onUnmounted(() => window.clearTimeout(timer))
</script>

<template>
  <footer class="page-footer">
    <div class="page-footer-project">
      <div class="page-footer-project__link">
        <a href="https://beian.miit.gov.cn/" target="_blank">
          <img src="../assets/images/beian_miit.png" width="16" height="16" />
          桂ICP备2025072992号-1
        </a>
        <a href="https://beian.miit.gov.cn/" target="_blank">
          <img src="../assets/images/beian_mps.png" width="16" height="16" />
          桂公网安备45100002000510号
        </a>
      </div>
    </div>
    <div class="page-footer-copyright">
      ©
      {{ dayjs().year() > 2024 ? `2024 - ${dayjs().year()}` : 2024 }}
      BG7QVU.
      <Transition name="footer-note" mode="out-in" appear>
        <span v-if="showingViews" :key="route.path"
          >构建于 {{ builtAt }} &nbsp;|&nbsp; 今日浏览量
          {{ views ?? '—' }}.</span
        >
        <span v-else
          >Built with Vue.js and NestJS. Licensed under the MIT License.</span
        >
      </Transition>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/media_screen.scss' as screen;
@media (prefers-reduced-motion: no-preference) {
  .footer-note-enter-active,
  .footer-note-leave-active {
    transition: opacity 180ms ease;
  }
  .footer-note-enter-from,
  .footer-note-leave-to {
    opacity: 0;
  }
}

.page-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 4px 8px;
  color: var(--color-base--subtle);
  font-size: 12px;
  line-height: 1.5;

  .page-footer-copyright {
    text-align: right;
  }

  .page-footer-project {
    display: flex;
    justify-content: center;
    max-width: 100%;
  }

  .page-footer-project__link {
    display: flex;
    gap: calc(var(--gap-value) / 6);

    a {
      display: flex;
      align-items: center;
      gap: 3px;
      color: var(--color-base--subtle);
      text-decoration: none;
      padding: 2px 6px;
      border-radius: 8px;
      transition: var(--transition-hover);

      &:hover {
        background: var(--border-color-base);
      }

      &:active {
        transform: scale(0.98);
      }
    }

    img {
      width: 16px;
      height: 16px;
      border-radius: 50%;
    }
  }
}

@include screen.media-screen(mobile) {
  .page-footer {
    justify-content: center;
    align-items: center;
    .page-footer-copyright {
      flex: 0 1 100%;
      min-width: 0;
      width: 100%;
      text-align: center;
      overflow-wrap: anywhere;
    }

    .page-footer-project {
      width: 100%;
      padding-bottom: 0.25rem;
    }

    .page-footer-project__name {
      margin: 10px;
    }

    .page-footer-project__link {
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.75px;
    }
  }
}
</style>
