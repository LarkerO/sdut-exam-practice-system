<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const user = useUserStore()
function refresh() {
  void user.syncAll().catch(() => {})
}
onMounted(refresh)
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-2 text-sm text-(--color-base--subtle)"
  >
    <span v-if="!user.login.isLogged"
      >游客记录仅保存在当前浏览器。登录后可同步账号下的记录。</span
    >
    <span v-else-if="!user.setting.auto_sync_data"
      >自动同步已关闭，可在设置中开启跨设备同步。</span
    >
    <template v-else>
      <span v-if="user.syncState === 'error'" role="alert"
        >同步未完成，本机记录已保留。</span
      >
      <span v-else>使用同一账号可跨设备查看记录、继续学习。</span>
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-refresh-cw"
        :loading="user.syncState === 'syncing'"
        @click="refresh"
        >立即同步</UButton
      >
    </template>
  </div>
</template>
