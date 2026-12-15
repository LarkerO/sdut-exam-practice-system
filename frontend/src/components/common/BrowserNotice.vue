<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotifyStore } from '@/stores/notify'

defineProps<{ browser: string }>()
const emit = defineEmits<{ dismiss: [] }>()
const route = useRoute()
const router = useRouter()
const notifications = useNotifyStore()
const manual = ref(false)
const link = computed(
  () => new URL(router.resolve(route.fullPath).href, location.origin).href,
)

async function copyLink() {
  try {
    await navigator.clipboard.writeText(link.value)
    emit('dismiss')
    notifications.addMessage('success', '链接已复制，请粘贴到外部浏览器打开。')
  } catch {
    manual.value = true
  }
}
</script>

<template>
  <aside
    role="status"
    aria-label="浏览器使用建议"
    class="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[170] mx-auto max-w-xl space-y-3 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4 text-sm leading-relaxed text-(--color-base) shadow-(--box-shadow-diverge)"
  >
    <p>
      <UIcon
        name="i-lucide-external-link"
        class="mr-1 size-5 align-middle text-primary"
        aria-hidden="true"
      />
      当前使用的是{{
        browser
      }}浏览器，部分功能可能受限。建议复制链接，在外部浏览器中打开。
    </p>
    <label v-if="manual" class="block">
      无法访问剪贴板，请长按复制链接。
      <input
        readonly
        :value="link"
        class="mt-1 w-full rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-3 py-2 text-base select-all"
        @focus="($event.target as HTMLInputElement).select()"
      />
    </label>
    <div class="flex flex-wrap justify-end gap-2">
      <UButton color="neutral" variant="outline" @click="emit('dismiss')"
        >忽略并继续使用</UButton
      >
      <UButton
        color="primary"
        variant="solid"
        icon="i-lucide-copy"
        @click="copyLink"
        >复制链接</UButton
      >
    </div>
  </aside>
</template>
