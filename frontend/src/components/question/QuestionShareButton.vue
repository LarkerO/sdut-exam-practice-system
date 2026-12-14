<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useNotifyStore } from '@/stores/notify'
const props = defineProps<{ pid?: string }>()
const router = useRouter()
const notify = useNotifyStore()
async function copy() {
  if (!props.pid) return
  const href = new URL(
    router.resolve({ name: 'view', query: { pid: props.pid } }).href,
    location.origin,
  ).href
  try {
    await navigator.clipboard.writeText(href)
    notify.addMessage('success', '题目链接已复制')
  } catch {
    notify.addMessage('failed', '无法访问剪贴板，请复制链接：' + href)
  }
}
</script>
<template>
  <UButton
    v-if="pid"
    color="neutral"
    variant="ghost"
    icon="i-lucide-link"
    aria-label="复制本题链接"
    v-tippy="{ appendTo: 'parent', content: '复制本题链接' }"
    @click="copy"
  />
</template>
