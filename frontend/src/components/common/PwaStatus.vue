<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { cookieAccepted, withdrawalOpen } from '@/services/privacy'
import { useNotifyStore } from '@/stores/notify'
import BrowserNotice from './BrowserNotice.vue'
import { incompatibleClient } from '@/services/app-compatibility'
import { databaseReloadRequired } from '@/services/local-writes'
import {
  offline,
  needsAppUpdate,
  preparingReload,
  pwaError,
  checkingUpdate,
  applyAppUpdate,
  checkAppUpdate,
} from '@/services/pwa'

const route = useRoute()
const postponed = ref(false)
const notifications = useNotifyStore()
const browser = /MicroMessenger/i.test(navigator.userAgent)
  ? '微信'
  : /AlipayClient/i.test(navigator.userAgent)
    ? '支付宝'
    : /(?:M?QQBrowser|\bQQ\/|V1_AND_SQ_|V1_IPH_SQ_)/i.test(navigator.userAgent)
      ? 'QQ'
      : ''
const browserDismissed = ref(false)
const studying = computed(() => ['/practice', '/test'].includes(route.path))
watch([needsAppUpdate, () => route.path], () => {
  postponed.value = false
})
const mandatory = computed(
  () => incompatibleClient.value || databaseReloadRequired.value,
)
const showUpdate = computed(
  () => needsAppUpdate.value && (!postponed.value || mandatory.value),
)
</script>

<template>
  <div
    v-if="preparingReload || databaseReloadRequired"
    class="fixed inset-0 z-[190] bg-(--background-color-overlay)"
    aria-hidden="true"
  />
  <Transition name="notice" appear mode="out-in">
    <aside
      v-if="
        preparingReload ||
        mandatory ||
        (cookieAccepted && (offline || showUpdate || pwaError))
      "
      role="status"
      aria-live="polite"
      class="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[210] mx-auto max-h-[80dvh] overflow-y-auto max-w-xl space-y-3 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4 text-base leading-relaxed text-(--color-base) shadow-(--box-shadow-diverge)"
    >
      <p v-if="preparingReload" class="flex items-center gap-3">
        <UIcon
          name="i-lucide-loader-circle"
          class="size-8 shrink-0 animate-spin text-primary"
          aria-hidden="true"
        />
        正在等待本机记录保存并更新，请稍候…
      </p>
      <template v-else>
        <p v-if="offline" class="flex items-center gap-3">
          <UIcon
            name="i-lucide-wifi-off"
            class="size-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          当前离线，本机记录已保留。取题、登录和云同步需要联网。
        </p>
        <p v-if="databaseReloadRequired" class="flex items-center gap-3">
          <UIcon
            name="i-lucide-refresh-cw"
            class="size-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          其他窗口已升级本机数据库，请重新打开本页后继续。
        </p>
        <p v-else-if="incompatibleClient" class="flex items-center gap-3">
          <UIcon
            name="i-lucide-refresh-cw"
            class="size-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          当前版本需要更新。云端请求已暂停，本机学习记录会保留。
        </p>
        <p v-else-if="showUpdate" class="flex items-center gap-3">
          <UIcon
            name="i-lucide-refresh-cw"
            class="size-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          新版本已准备好。{{
            studying ? '建议完成本轮学习后再更新。' : '可更新并重新打开本页。'
          }}
        </p>
        <p
          v-if="pwaError"
          class="flex items-center gap-3 text-(--color-base--subtle)"
        >
          <UIcon
            name="i-lucide-circle-alert"
            class="size-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          {{ pwaError }}
        </p>
        <UButton
          v-if="pwaError && !showUpdate"
          icon="i-lucide-x"
          class="ml-auto flex"
          @click="pwaError = ''"
          >关闭提示</UButton
        >
        <div v-if="showUpdate" class="flex flex-wrap justify-end gap-2">
          <UButton
            icon="i-lucide-refresh-cw"
            color="primary"
            variant="solid"
            @click="applyAppUpdate"
            >{{
              databaseReloadRequired ? '重新打开本页' : '更新并刷新'
            }}</UButton
          >
          <UButton
            icon="i-lucide-clock"
            v-if="!mandatory"
            @click="postponed = true"
            >稍后</UButton
          >
          <UButton
            v-if="incompatibleClient"
            icon="i-lucide-search"
            :loading="checkingUpdate"
            @click="checkAppUpdate(true)"
            >检查更新</UButton
          >
        </div>
      </template>
    </aside>
    <BrowserNotice
      v-else-if="
        browser &&
        !browserDismissed &&
        cookieAccepted &&
        !withdrawalOpen &&
        !notifications.messageStack.length &&
        route.name &&
        route.name !== 'authCallback'
      "
      :browser="browser"
      @dismiss="browserDismissed = true"
    />
  </Transition>
</template>
