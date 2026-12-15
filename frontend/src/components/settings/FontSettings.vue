<script setup lang="ts">
import { ref } from 'vue'
import {
  latinFonts,
  chineseFonts,
  fontPreferences,
  applyFonts,
} from '@/services/font-preferences'
import { useNotifyStore } from '@/stores/notify'
const notify = useNotifyStore()
const loading = ref(false)
async function change(field: 'latin' | 'chinese', value: string) {
  loading.value = true
  try {
    await applyFonts({ ...fontPreferences.value, [field]: value })
  } catch {
    notify.addMessage('failed', '字体加载失败，请检查网络后重试')
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <section class="mb-6 space-y-4">
    <h2 class="font-semibold">字体</h2>
    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField
        label="英文及字符字体"
        description="优先用于英文、数字和符号。"
      >
        <USelect
          :model-value="fontPreferences.latin"
          :items="latinFonts"
          :disabled="loading"
          class="w-full"
          aria-label="英文及字符字体"
          @update:model-value="change('latin', $event)"
        />
      </UFormField>
      <UFormField
        label="中文字体"
        description="用于中文和未被首选字体覆盖的字符。"
      >
        <USelect
          :model-value="fontPreferences.chinese"
          :items="chineseFonts"
          :disabled="loading"
          class="w-full"
          aria-label="中文字体"
          @update:model-value="change('chinese', $event)"
        />
      </UFormField>
    </div>
    <p class="rounded-lg bg-(--color-surface-2) p-3 text-base">
      学习有进度，复习有方向。 Aa Bb 0123456789 + − × ÷ =
    </p>
    <p class="text-sm leading-relaxed text-(--color-base--subtle)">
      仅加载已选字体；设置保存在本浏览器。
    </p>
  </section>
</template>
