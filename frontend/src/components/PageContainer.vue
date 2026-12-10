<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, nextTick, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

import { useCardStore } from '@/stores/card'
import { useUserStore } from '@/stores/user'
import ContainerPanel from '@/components/ContainerPanel.vue'
import PageFooter from '@/components/PageFooter.vue'
import PageViewContainer from '@/components/PageViewContainer.vue'
import { preloadStudyPage } from '@/router'
import { pendingRoute, routeLoadError } from '@/services/route-loading'

const cardStore = useCardStore()
const userStore = useUserStore()

const route = useRoute()
const navigationTabs = computed(() =>
  [
    { path: '/', label: '引导', focus: false },
    { path: '/memory', label: '记忆', focus: true },
    { path: '/practice', label: '刷题', focus: true },
    {
      path: '/view',
      label: cardStore.questionFocusMode ? '看题' : '背题',
      focus: true,
    },
    { path: '/recitation', label: '背诵区', focus: true },
    { path: '/search', label: '搜题', focus: false },
    { path: '/test', label: '练习', focus: false },
    { path: '/star', label: '收藏', focus: true },
    { path: '/stat', label: '统计', focus: true },
    { path: '/export', label: '导出', focus: false },
    { path: '/faq', label: 'FAQ', focus: false },
    { path: '/advanced', label: '设置', focus: false },
    ...(userStore.profile.permission >= 10
      ? [{ path: '/admin', label: '管理', focus: false }]
      : []),
    { path: '/about', label: '关于', focus: false },
    { path: '/privacy', label: '用户协议与隐私政策', focus: false },
    ...(route.path === '/privacy' ||
    route.path === '/privacy/personal-information'
      ? [
          {
            path: '/privacy/personal-information',
            label: '个人信息收集及与第三方共享清单',
            focus: false,
          },
        ]
      : []),
  ].filter((tab) => !cardStore.questionFocusMode || tab.focus),
)

interface FocusTooltip {
  show(): void
  hide(): void
}
let focusTooltip: FocusTooltip | undefined
let hintRequested = false
let hintTimer: ReturnType<typeof setTimeout> | undefined
let focusInfoTimer: ReturnType<typeof setTimeout> | undefined
const focusInfoVisible = ref(false)
const focusExpanded = ref(false)
function dismissFocusHint() {
  hintRequested = false
  clearTimeout(hintTimer)
  focusTooltip?.hide()
}
function showFocusHint() {
  if (
    !hintRequested ||
    route.path !== '/' ||
    cardStore.questionFocusMode ||
    !focusTooltip
  )
    return
  focusTooltip.show()
  clearTimeout(hintTimer)
  hintTimer = setTimeout(dismissFocusHint, 10000)
}
function bindFocusHint(instance: FocusTooltip) {
  focusTooltip = instance
  void nextTick(showFocusHint)
}
watch(
  () => route.fullPath,
  () => {
    dismissFocusHint()
    if (route.path === '/' && !cardStore.questionFocusMode) {
      hintRequested = true
      void nextTick(showFocusHint)
    }
  },
  { immediate: true },
)
watch(
  () => cardStore.questionFocusMode,
  (active) => {
    dismissFocusHint()
    clearTimeout(focusInfoTimer)
    focusExpanded.value = false
    focusInfoVisible.value = active
    if (active)
      focusInfoTimer = setTimeout(() => {
        focusInfoVisible.value = false
      }, 10000)
  },
)
function finishFocusInfo() {
  if (cardStore.questionFocusMode && !focusInfoVisible.value)
    focusExpanded.value = true
}
function preloadTab(event: Event) {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(
    'a[href]',
  )
  if (link) preloadStudyPage(new URL(link.href).pathname)
}
function dismissHintForTab(event: Event) {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(
    'a[href]',
  )
  if (link && new URL(link.href).pathname !== '/') dismissFocusHint()
}
const sidebarHidden = ref(
  localStorage.getItem('study_sidebar_hidden') === 'true',
)
watch(
  () => route.path,
  (path) => {
    sidebarHidden.value =
      path.startsWith('/recitation') ||
      localStorage.getItem('study_sidebar_hidden') === 'true'
    cardStore.mobileShowPanel = false
  },
  { immediate: true },
)
function toggleSidebar() {
  dismissFocusHint()
  sidebarHidden.value = !sidebarHidden.value
  localStorage.setItem('study_sidebar_hidden', String(sidebarHidden.value))
  cardStore.mobileShowPanel = false
}

const isViewActive = computed(() => {
  return route.path.startsWith('/view')
})

const isMobile = ref(window.innerWidth <= 1080)
let focusTransitionPending = false
let ownsFullscreen = false

const handleFocusModeResize = () => {
  isMobile.value = window.innerWidth <= 1080
}

const showFocusMode = async () => {
  dismissFocusHint()
  if (focusTransitionPending) return
  cardStore.questionFocusMode = !cardStore.questionFocusMode
  focusTransitionPending = true
  try {
    if (cardStore.questionFocusMode) {
      if (
        !document.fullscreenElement &&
        document.documentElement.requestFullscreen
      ) {
        await document.documentElement.requestFullscreen()
        ownsFullscreen = true
      }
    } else if (ownsFullscreen && document.fullscreenElement) {
      await document.exitFullscreen()
    }
  } catch {
    // Focus mode remains available when the browser denies fullscreen.
  } finally {
    if (!cardStore.questionFocusMode) ownsFullscreen = false
    focusTransitionPending = false
  }
}

const openDashboard = () => {
  dismissFocusHint()
  if (!isMobile.value) {
    toggleSidebar()
    return
  }
  sidebarHidden.value = false
  cardStore.mobileShowPanel = !cardStore.mobileShowPanel
}

const viewportHeight = ref<number>(0)

const updateViewportHeight = () => {
  viewportHeight.value = window.innerHeight * 0.01
}

onMounted(() => {
  window.addEventListener('resize', handleFocusModeResize)
  window.addEventListener('resize', updateViewportHeight)
  updateViewportHeight()
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})
function handleFullscreenChange() {
  if (ownsFullscreen && !document.fullscreenElement) {
    ownsFullscreen = false
    cardStore.questionFocusMode = false
  }
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleFocusModeResize)
  window.removeEventListener('resize', updateViewportHeight)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  dismissFocusHint()
  clearTimeout(focusInfoTimer)
})
</script>

<template>
  <main
    class="page-container"
    :class="{
      'focus-mode': cardStore.questionFocusMode,
      'focus-expanded': focusExpanded,
      'sidebar-hidden': sidebarHidden,
    }"
    :style="{ '--viewport-height': viewportHeight + 'px' }"
  >
    <div class="page-sidebar"><ContainerPanel /></div>
    <div class="page-container-main">
      <TransitionGroup
        name="focus-tab"
        tag="nav"
        class="page-container-main-tools"
        aria-label="学习导航"
        @pointerover="preloadTab"
        @focusin="preloadTab"
        @pointerdown="preloadTab"
        @click="dismissHintForTab"
      >
        <RouterLink
          v-for="tab in navigationTabs"
          :key="tab.path"
          :to="tab.path"
          class="page-container-main-tools__button"
          :class="{
            'privacy-tab': tab.path === '/privacy',
            'personal-information-tab':
              tab.path === '/privacy/personal-information',
            active:
              tab.path === '/view'
                ? isViewActive
                : tab.path === '/admin' && route.path.startsWith('/admin'),
          }"
          active-class="active"
          >{{ tab.label }}</RouterLink
        >
      </TransitionGroup>
      <div class="page-container-main-wrapper" :aria-busy="!!pendingRoute">
        <div v-if="pendingRoute" class="route-loading-status" role="status">
          正在切换页面…
        </div>
        <div
          v-else-if="routeLoadError"
          class="route-loading-status"
          role="alert"
        >
          {{ routeLoadError }}
        </div>
        <router-view v-slot="{ Component }">
          <transition name="route" mode="out-in" appear>
            <keep-alive :include="['SearchView', 'TestView', 'StarView']">
              <component
                :is="Component"
                :key="route.fullPath"
                :class="{ 'route-pending': !!pendingRoute }"
              />
            </keep-alive>
          </transition>
        </router-view>
        <PageViewContainer />
      </div>
      <PageFooter>
        <UButton
          class="sidebar-toggle"
          color="neutral"
          variant="soft"
          size="xs"
          :icon="
            sidebarHidden
              ? 'i-lucide-panel-left-open'
              : 'i-lucide-panel-left-close'
          "
          :aria-label="
            sidebarHidden ? '显示题数和登录面板' : '隐藏题数和登录面板'
          "
          :aria-expanded="!sidebarHidden"
          @click="toggleSidebar"
          >{{ sidebarHidden ? '显示面板' : '隐藏面板' }}</UButton
        >
      </PageFooter>
    </div>
    <div class="page-focus-mode-tools">
      <button
        type="button"
        class="page-focus-mode-tool focus-mode"
        :class="{ active: cardStore.questionFocusMode }"
        :aria-label="
          cardStore.questionFocusMode ? '退出专注模式' : '进入专注模式'
        "
        :aria-pressed="cardStore.questionFocusMode"
        v-tippy="{
          content: '点击开启专注模式，简洁视图更易读',
          trigger: 'manual',
          placement: 'left',
          hideOnClick: false,
          onCreate: bindFocusHint,
        }"
        @click="showFocusMode"
      >
        <span class="page-focus-mode-tool__button material-icons">
          {{ cardStore.questionFocusMode ? 'zoom_in_map' : 'zoom_out_map' }}
        </span>
      </button>
      <button
        type="button"
        class="page-focus-mode-tool dashboard"
        :class="{
          active: isMobile ? cardStore.mobileShowPanel : !sidebarHidden,
        }"
        aria-label="切换题数和登录面板"
        :aria-expanded="isMobile ? cardStore.mobileShowPanel : !sidebarHidden"
        @click="openDashboard"
      >
        <span class="page-focus-mode-tool__button material-icons">
          dashboard
        </span>
      </button>
    </div>
    <Transition name="focus-info" @after-leave="finishFocusInfo">
      <div class="page-focus-mode-info" v-if="focusInfoVisible" role="status">
        当前处于专注模式，右下角菜单可控制退出
      </div>
    </Transition>
  </main>
</template>

<style lang="scss" scoped>
.route-loading-status {
  position: absolute;
  inset: 0 0 auto;
  z-index: 20;
  padding: 8px 16px;
  background: var(--color-surface-1);
  color: var(--color-base--subtle);
  border-bottom: 1px solid var(--border-color-base);
  font-size: 13px;
  pointer-events: none;
}
.route-pending {
  opacity: 0.65;
}
.route-enter-active,
.route-leave-active {
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}

.route-enter-from,
.route-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}

.route-enter-to,
.route-leave-from {
  transform: translateX(0);
  opacity: 1;
}
</style>

<style lang="scss" scoped>
@use '@/assets/styles/focus_mode.scss' as focus;

.page-focus-mode-info {
  position: absolute;
  top: calc(100% + 2px);
  left: 50%;
  transform: translateX(-50%);
  color: var(--color-base--subtle);
  font-size: 12px;
  white-space: nowrap;
  padding: 2px 10px;
  transition: focus.$focus-mode-transition-duration;
  animation: focus-info-pulse 1600ms ease-in-out infinite;
}
@keyframes focus-info-pulse {
  0%,
  100% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
}
.focus-info-leave-active {
  animation: none;
  transition: opacity 160ms ease;
}
.focus-info-leave-to {
  opacity: 0;
}

.page-focus-mode-tools {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 0.5rem;
  position: fixed;
  right: 0.75rem;
  bottom: 2rem;
  z-index: 99999;
  padding: 8px 2px;
  border: 1px solid var(--border-color-base--darker);
  border-radius: 32px;
  background: var(--color-surface-0);
  box-shadow: 0 2px 48px var(--border-color-base--darker);
  user-select: none;

  .page-focus-mode-tool {
    display: flex;
    align-items: center;
    gap: 2px;
    color: var(--color-base--subtle);
    font-size: 12px;
    padding: 6px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    transition: focus.$focus-mode-transition-duration;
    cursor: pointer;

    &:hover {
      background: var(--border-color-base);
    }

    .material-icons {
      font-size: 20px;
      transition: focus.$focus-mode-transition-duration;

      &:active {
        transform: scale(0.9);
        transition-duration: 80ms;
      }
    }

    &.focus-mode,
    &.dashboard {
      color: var(--color-base--subtle);
      transition-duration: 150ms;

      &.active {
        color: var(--color-primary);
      }
    }
  }
}
</style>

<style lang="scss" scoped>
@use '@/assets/styles/media_screen.scss' as screen;
@use '@/assets/styles/focus_mode.scss' as focus;

.sidebar-toggle {
  min-height: 20px;
  padding-block: 1px;
  flex-shrink: 0;

  @include screen.media-screen(mobile) {
    display: none;
  }
}

.page-container {
  --container-height: 81dvh;
  --panel-width: 300px;
  display: grid;
  grid-template-columns: var(--panel-width) minmax(0, 1fr);
  // Content must scroll inside the card instead of enlarging the grid row.
  grid-template-rows: minmax(0, 1fr);
  justify-content: center;
  gap: calc(var(--gap-value) * 2);
  min-height: 400px;
  height: var(--container-height);
  width: calc(100% - 16rem);
  margin: 1.75rem 8rem 6rem;
  position: relative;
  transition:
    width 300ms ease,
    height 300ms ease,
    margin 300ms ease,
    padding 300ms ease,
    grid-template-columns 250ms ease,
    gap 250ms ease;

  &.sidebar-hidden {
    grid-template-columns: 0 minmax(0, 1fr);
    gap: 0;
  }
  .page-sidebar {
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    opacity: 1;
    transform: scale(1);
    transform-origin: left center;
    transition:
      opacity 220ms ease,
      transform 250ms ease;
    :deep(.page-container-panel) {
      height: 100%;
      width: var(--panel-width);
    }
  }
  &.sidebar-hidden .page-sidebar {
    opacity: 0;
    transform: scale(0.94);
    pointer-events: none;
  }

  @include screen.media-screen(phone) {
    --container-height: 84dvh;
  }

  .page-container-main {
    display: flex;
    flex: 1;
    width: 100%;
    min-width: 0;
    min-height: 0;
    border: 1px solid var(--border-color-base);
    border-radius: 10px;
    background: var(--color-surface-0);
    box-shadow: var(--box-shadow-diverge);
    transition: box-shadow 200ms ease;
    position: relative;

    &:hover {
      box-shadow: var(--box-shadow-diverge--hover);
    }

    .page-container-main-tools {
      display: flex;
      align-items: center;
      gap: calc(var(--gap-value) * 0.5);
      position: absolute;
      left: 0;
      right: 0;
      flex-wrap: wrap;
      bottom: calc(100% + 2px);

      .page-container-main-tools__button {
        display: block;
        &.privacy-tab {
          margin-left: auto;
        }
        &.personal-information-tab {
          max-width: none;
        }
        max-width: 10rem;
        overflow: hidden;
        color: var(--color-base--subtle);
        font-size: 12px;
        padding: 2px 4px;
        border-radius: 12px;
        text-decoration: none;
        white-space: nowrap;
        transition: var(--transition-hover);
        user-select: none;

        &:hover {
          color: var(--color-surface-0);
          padding: 2px 8px;
          background: var(--color-primary);
        }

        &:active {
          transform: scale(0.9);
        }

        &.active {
          color: var(--color-base--emphasized);
          font-size: 13px;
          font-weight: bold;

          &:hover {
            color: var(--color-surface-0);
          }
        }
      }
      .focus-tab-move,
      .focus-tab-enter-active,
      .focus-tab-leave-active {
        transition:
          opacity 220ms ease,
          transform 250ms ease,
          max-width 250ms ease,
          padding 250ms ease;
      }
      .focus-tab-enter-from,
      .focus-tab-leave-to {
        opacity: 0;
        max-width: 0;
        padding-inline: 0;
        transform: translateY(-6px);
      }
    }

    .page-container-main-wrapper {
      width: 100%;
      height: 100%;
      min-height: 0;
      border-radius: 10px;
      position: relative;
      overflow: hidden;
    }

    .page-container-slide {
      height: 100%;
      padding: 1.5rem;
    }
  }
}

@include screen.media-screen(mobile) {
  .page-container {
    --container-height: 83dvh;
    display: flex;
    width: 100%;
    padding: 0 0.75rem;
    margin: 2.25rem 0 6rem;

    .page-sidebar {
      display: contents;
    }
    &.sidebar-hidden .page-sidebar {
      opacity: 1;
      transform: none;
      pointer-events: auto;
    }

    .page-container-main {
      width: 100%;

      .page-container-main-tools {
        width: 100%;
        bottom: calc(100% + 4px);
        padding-bottom: 5px;
        overflow-x: auto;
        flex-wrap: nowrap;
        .page-container-main-tools__button {
          flex-shrink: 0;
        }
        .privacy-tab {
          margin-left: 0;
        }
      }
    }
  }
}

.page-container.focus-mode {
  --container-height: calc(100 * var(--viewport-height) - 4rem);
  width: 100%;
  min-height: 0;
  padding: 0 0.75rem;
  margin: 2.25rem 0 1.75rem;

  .sidebar-toggle {
    display: none;
  }
  &.focus-expanded {
    --container-height: calc(100 * var(--viewport-height) - 2.25rem);
    margin-bottom: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .page-container,
  .page-container .page-sidebar,
  .page-container .page-container-main-tools > a,
  .page-focus-mode-info {
    transition: none;
    animation: none;
  }
}
</style>
