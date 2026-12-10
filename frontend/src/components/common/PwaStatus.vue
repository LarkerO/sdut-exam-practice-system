<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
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
  <aside
    v-if="offline || showUpdate || preparingReload || pwaError"
    role="status"
    aria-live="polite"
    class="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[210] mx-auto max-w-xl space-y-2 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4 text-sm text-(--color-base) shadow-(--box-shadow-diverge)"
  >
    <p v-if="preparingReload">正在等待本机记录保存并更新，请稍候…</p>
    <template v-else>
      <p v-if="offline">
        当前离线，本机记录已保留。取题、登录和云同步需要联网。
      </p>
      <p v-if="databaseReloadRequired">
        其他窗口已升级本机数据库，请重新打开本页后继续。
      </p>
      <p v-else-if="incompatibleClient">
        当前版本需要更新。云端请求已暂停，本机学习记录会保留。
      </p>
      <p v-else-if="showUpdate">
        新版本已准备好。{{
          studying ? '建议完成本轮学习后再更新。' : '可更新并重新打开本页。'
        }}
      </p>
      <p v-if="pwaError" class="text-(--color-base--subtle)">{{ pwaError }}</p>
      <UButton
        v-if="pwaError && !showUpdate"
        size="sm"
        @click="pwaError = ''"
        >关闭提示</UButton
      >
      <div v-if="showUpdate" class="flex flex-wrap gap-2">
        <UButton color="primary" variant="solid" @click="applyAppUpdate">{{
          databaseReloadRequired ? '重新打开本页' : '更新并刷新'
        }}</UButton>
        <UButton v-if="!mandatory" @click="postponed = true">稍后</UButton>
        <UButton
          v-if="incompatibleClient"
          :loading="checkingUpdate"
          @click="checkAppUpdate(true)"
          >检查更新</UButton
        >
      </div>
    </template>
  </aside>
</template>
