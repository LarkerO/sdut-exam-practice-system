<script setup lang="ts">
import { studyFontSize as size } from '@/services/appearance'
</script>
<template>
  <UPopover>
    <UButton
      color="neutral"
      variant="ghost"
      size="sm"
      icon="i-lucide-type"
      aria-label="调整页面字体大小"
      v-tippy="{ appendTo: 'parent', content: '字体大小' }"
    />
    <template #content>
      <div class="flex items-center gap-3 p-3 text-sm text-(--color-base)">
        <UButton
          color="neutral"
          variant="soft"
          size="xs"
          :disabled="size <= 12"
          aria-label="缩小字体"
          @click="size -= 2"
          >A−</UButton
        >
        <span>{{ size }}px</span>
        <UButton
          color="neutral"
          variant="soft"
          size="xs"
          :disabled="size >= 28"
          aria-label="放大字体"
          @click="size += 2"
          >A+</UButton
        >
        <UButton color="neutral" variant="ghost" size="xs" @click="size = 16"
          >重置</UButton
        >
      </div>
    </template>
  </UPopover>
</template>
