<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { get, type ApiEnvelope } from '@/api/api'
import { useAuthStore } from '@/stores/auth'
import { useCardStore } from '@/stores/card'
const auth = useAuthStore()
const cards = useCardStore()
const configured = ref(false)
const loading = ref(true)
const error = ref('')
onMounted(async () => {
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
</script>
<template>
  <section
    class="mx-auto flex max-w-md flex-col gap-5 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-6 text-(--color-base) shadow-(--box-shadow-diverge)"
    role="dialog"
    aria-modal="true"
    aria-labelledby="login-title"
  >
    <div class="flex items-center justify-between gap-3">
      <h2 id="login-title" class="text-xl font-semibold">账号登录</h2>
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-x"
        aria-label="关闭登录面板"
        @click="cards.closeAllCard()"
      />
    </div>
    <p class="text-sm leading-7 text-(--color-base--subtle)">
      通过统一账号登录后，可在不同设备同步做题进度、错题和作答记录。
    </p>
    <p
      v-if="!loading && !configured"
      class="text-sm text-(--color-base--subtle)"
    >
      {{ error || '统一登录暂未开放，请先使用访客模式学习。' }}
    </p>
    <UButton
      color="primary"
      variant="solid"
      block
      :loading="loading"
      :disabled="!configured || loading"
      icon="i-lucide-log-in"
      @click="auth.startLogin()"
      >前往统一登录</UButton
    >
    <UButton color="neutral" variant="ghost" block @click="cards.closeAllCard()"
      >继续以访客身份学习</UButton
    >
  </section>
</template>
