<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import UApp from '@nuxt/ui/components/App.vue'
import PageHeader from './components/PageHeader.vue'
import PageContainer from './components/PageContainer.vue'
import PrivacyNotices from './components/privacy/PrivacyNotices.vue'
import NotifyContainer from './components/common/NotifyContainer.vue'
import PwaStatus from './components/common/PwaStatus.vue'
import { startPwa } from '@/services/pwa'

import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'
import { usePeersStore } from '@/stores/peers'
import { routePathToActivity } from '@/services/peer-assets'
import { sessionWriteVersion, studyRecordVersion } from '@/services/study-changes'

const route = useRoute()
const authStore = useAuthStore()
const embeddedCallback =
  window.self !== window.top && location.pathname === '/auth/callback'
const userStore = useUserStore()
const questionStore = useQuestionStore()
const peersStore = usePeersStore()

const resolveCurrentSubjectLabel = () => {
  const raw = Number(route.query.subject)
  if (!Number.isFinite(raw) || raw <= 0) return ''
  const all = [
    ...(questionStore.questionInfo.cultural_lesson || []),
    ...(questionStore.questionInfo.profession_lesson || []),
  ]
  const matched = all.find((lesson) => lesson.subject === raw)
  return matched ? matched.name.replace(/_V\d+$/i, '') : ''
}

watch(
  () => [userStore.login.isLogged, Boolean(authStore.token)] as const,
  ([logged, hasToken]) => {
    if (logged && hasToken) {
      void peersStore.syncLoginState(
        routePathToActivity(route.path),
        resolveCurrentSubjectLabel(),
      )
    } else {
      peersStore.resetLoginState()
    }
  },
  { immediate: true },
)

watch(
  () => [
    route.path,
    route.query.subject,
    questionStore.questionInfo.cultural_lesson.length,
    questionStore.questionInfo.profession_lesson.length,
  ],
  () => {
    peersStore.updateRouteContext(
      routePathToActivity(route.path),
      resolveCurrentSubjectLabel(),
    )
  },
)
watch(studyRecordVersion, () => {
  void userStore.updateProgressCount().catch(() => {})
})

const sync = () => {
  void authStore.initialize().catch(() => {})
}
const handleStorage = (event: StorageEvent) => {
  if (event.key === 'study_user') location.reload()
}
let sessionTimer: number | undefined
watch(sessionWriteVersion, () => {
  if (sessionTimer !== undefined || embeddedCallback) return
  sessionTimer = window.setTimeout(() => {
    sessionTimer = undefined
    userStore.scheduleSync()
  }, 2500)
})
let syncTimer: number | undefined
let stopPwa: (() => void) | undefined
onMounted(() => {
  if (embeddedCallback) return
  stopPwa = startPwa()
  // Show persisted local records immediately; network recovery runs separately.
  void questionStore
    .getQuestionInfo()
    .then(() => userStore.updateProgressCount())
    .catch(() => {})
  if (!location.pathname.startsWith('/auth/callback')) sync()
  window.addEventListener('online', sync)
  window.addEventListener('storage', handleStorage)
  syncTimer = window.setInterval(() => {
    if (userStore.readLogin()) void userStore.syncAll().catch(() => {})
    else if (authStore.readToken()) sync()
  }, 60000)
})
onBeforeUnmount(() => {
  stopPwa?.()
  peersStore.stopRealtime(false)
  peersStore.stopSummaryPolling()
  window.removeEventListener('online', sync)
  window.removeEventListener('storage', handleStorage)
  window.clearTimeout(sessionTimer)
  window.clearInterval(syncTimer)
})
</script>

<template>
  <UApp :toaster="{ position: 'top-right' }">
    <RouterView v-if="embeddedCallback" />
    <template v-else>
      <PageHeader />
      <PageContainer />
      <PrivacyNotices />
      <NotifyContainer />
      <PwaStatus />
    </template>
  </UApp>
</template>

<style lang="scss">
#app {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: column;
  height: 100dvh;
  min-height: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .notice-enter-active,
  .notice-leave-active {
    transition:
      opacity 180ms ease,
      translate 180ms ease;
  }

  .notice-enter-from,
  .notice-leave-to {
    opacity: 0;

    translate: 0 12px;
  }
}
</style>
