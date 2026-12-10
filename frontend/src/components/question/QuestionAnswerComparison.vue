<script setup lang="ts">
defineProps<{ choice: string; answer: string; correct: boolean }>()
</script>
<template>
  <div
    class="question-answer-infos mr-auto flex gap-2"
    aria-live="polite"
    aria-label="答案比较"
  >
    <div class="flex flex-col">
      <span class="text-sm leading-none text-(--color-base--subtle)"
        >你的答案</span
      >
      <span
        class="text-4xl font-semibold"
        :style="{
          color: correct ? 'var(--success-color)' : 'var(--failed-color)',
        }"
        >{{ choice }}</span
      >
    </div>
    <div class="flex flex-col">
      <span class="text-sm leading-none text-(--color-base--subtle)"
        >正确答案</span
      >
      <span class="text-4xl font-semibold text-(--success-color)">{{
        answer
      }}</span>
    </div>
  </div>
</template>
