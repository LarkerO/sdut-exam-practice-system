<script setup lang="ts">
import QuestionContent from './QuestionContent.vue'
const props = defineProps<{
  question: {
    type: number
    answer: string[]
    explanation?: string
    solution_code?: string
    method?: string
    pitfall?: string
  }
}>()
// Only the offline importer creates this wrapper with HTML disabled in Markdown.
const importedHtml = () =>
  props.question.explanation?.startsWith('<div class="bank-markdown">')
</script>

<template>
  <div
    data-typography="question"
    class="mt-5 space-y-4 rounded-[10px] bg-(--color-surface-2) p-4 text-(--color-base)"
  >
    <div v-if="!importedHtml() && (question.type === 3 || question.type === 4)">
      <div class="mb-2 flex items-center gap-2 font-medium">
        <UIcon
          name="i-lucide-check-check"
          class="size-4 shrink-0 text-(--color-base--subtle)"
          aria-hidden="true"
        />
        参考答案
      </div>
      <p class="whitespace-pre-wrap break-words leading-[1.75]">
        {{ question.answer.join(' / ') || '见下方参考解答' }}
      </p>
    </div>
    <QuestionContent v-if="importedHtml()" :html="question.explanation" />
    <div v-else-if="question.explanation">
      <div class="mb-2 flex items-center gap-2 font-medium">
        <UIcon
          name="i-lucide-book-open"
          class="size-4 shrink-0 text-(--color-base--subtle)"
          aria-hidden="true"
        />
        解析
      </div>
      <p class="whitespace-pre-wrap break-words leading-[1.75]">
        {{ question.explanation }}
      </p>
    </div>
    <div v-if="question.method">
      <div class="mb-2 flex items-center gap-2 font-medium">
        <UIcon
          name="i-lucide-lightbulb"
          class="size-4 shrink-0 text-(--color-base--subtle)"
          aria-hidden="true"
        />
        做题方法
      </div>
      <p class="whitespace-pre-wrap break-words leading-[1.75]">
        {{ question.method }}
      </p>
    </div>
    <div v-if="question.pitfall">
      <div class="mb-2 flex items-center gap-2 font-medium">
        <UIcon
          name="i-lucide-triangle-alert"
          class="size-4 shrink-0 text-(--color-base--subtle)"
          aria-hidden="true"
        />
        易错点
      </div>
      <p class="whitespace-pre-wrap break-words leading-[1.75]">
        {{ question.pitfall }}
      </p>
    </div>
    <div v-if="question.solution_code">
      <div class="mb-2 flex items-center gap-2 font-medium">
        <UIcon
          name="i-lucide-code"
          class="size-4 shrink-0 text-(--color-base--subtle)"
          aria-hidden="true"
        />
        参考解答
      </div>
      <pre
        class="max-w-full overflow-x-auto rounded-lg bg-(--color-surface-1) p-3 text-sm leading-6"
        >{{ question.solution_code }}</pre
      >
    </div>
  </div>
</template>
