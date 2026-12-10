<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

import { useCardStore } from '@/stores/card'
import { useUserStore } from '@/stores/user'
import ContainerPanel from '@/components/ContainerPanel.vue'
import PageViewContainer from '@/components/PageViewContainer.vue'
import { preloadStudyPage } from '@/router'
import { pendingRoute, routeLoadError } from '@/services/route-loading'

const cardStore = useCardStore()
const userStore = useUserStore()

const route = useRoute()
function preloadTab(event: Event) {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(
    'a[href]',
  )
  if (link) preloadStudyPage(new URL(link.href).pathname)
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
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleFocusModeResize)
  window.removeEventListener('resize', updateViewportHeight)
})
</script>

<template>
  <main
    class="page-container"
    :class="{
      'focus-mode': cardStore.questionFocusMode,
      'sidebar-hidden': sidebarHidden,
    }"
    :style="{ '--viewport-height': viewportHeight + 'px' }"
  >
    <div class="page-sidebar"><ContainerPanel /></div>
    <UButton
      class="sidebar-toggle"
      color="neutral"
      variant="soft"
      size="xs"
      :icon="
        sidebarHidden ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'
      "
      :aria-label="sidebarHidden ? '显示题数和登录面板' : '隐藏题数和登录面板'"
      :aria-expanded="!sidebarHidden"
      @click="toggleSidebar"
      >{{ sidebarHidden ? '显示面板' : '隐藏面板' }}</UButton
    >
    <div class="page-container-main">
      <div
        class="page-container-main-tools"
        @pointerover="preloadTab"
        @focusin="preloadTab"
        @pointerdown="preloadTab"
      >
        <router-link
          to="/"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >引导</router-link
        >
        <router-link
          to="/memory"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >记忆</router-link
        >
        <router-link
          to="/practice"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >刷题</router-link
        >
        <router-link
          to="/view"
          class="page-container-main-tools__button"
          :class="{ active: isViewActive }"
          :active-class="'active'"
          >背题</router-link
        >
        <router-link
          to="/recitation"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >背诵区</router-link
        >
        <router-link
          to="/search"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >搜题</router-link
        >
        <router-link
          to="/test"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >练习</router-link
        >
        <router-link
          to="/star"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >收藏</router-link
        >
        <router-link
          to="/stat"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >统计</router-link
        >
        <router-link
          to="/export"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >导出</router-link
        >
        <router-link
          to="/faq"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >FAQ</router-link
        >
        <router-link
          to="/advanced"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >设置</router-link
        >
        <router-link
          v-if="userStore.profile.permission >= 10"
          to="/admin"
          class="page-container-main-tools__button"
          :class="{ active: route.path.startsWith('/admin') }"
          :active-class="'active'"
          >管理</router-link
        >
        <router-link
          to="/about"
          class="page-container-main-tools__button"
          :active-class="'active'"
          >关于</router-link
        >
      </div>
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
    <div class="page-focus-mode-info" v-if="cardStore.questionFocusMode">
      当前处于专注模式，右下角菜单可控制退出
    </div>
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
  color: var(--color-surface-4);
  font-size: 12px;
  white-space: nowrap;
  padding: 2px 10px;
  transition: focus.$focus-mode-transition-duration;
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
  position: absolute;
  left: 0;
  bottom: -30px;
  z-index: 10;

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
  margin: 1.75rem 8rem 1rem;
  position: relative;
  transition:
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
      bottom: calc(100% + 2px);

      .page-container-main-tools__button {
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
    margin: 2.25rem 0 0.75rem;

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
}

@media (prefers-reduced-motion: reduce) {
  .page-container,
  .page-container .page-sidebar {
    transition: none;
  }
}
</style>
