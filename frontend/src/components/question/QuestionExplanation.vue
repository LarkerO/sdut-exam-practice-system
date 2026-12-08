<script setup lang="ts">
defineProps<{
  question: {
    type: number
    answer: string[]
    explanation?: string
    solution_code?: string
    method?: string
    pitfall?: string
  }
}>()
</script>

<template>
  <div
    class="mt-5 space-y-4 rounded-[10px] bg-(--color-surface-2) p-4 text-(--color-base)"
  >
    <div v-if="question.type === 3 || question.type === 4">
      <div class="mb-2 font-medium">参考答案</div>
      <p class="whitespace-pre-wrap break-words">
        {{ question.answer.join(' / ') || '见下方参考解答' }}
      </p>
    </div>
    <div v-if="question.explanation">
      <div class="mb-2 font-medium">解析</div>
      <p class="whitespace-pre-wrap break-words leading-7">
        {{ question.explanation }}
      </p>
    </div>
    <div v-if="question.method">
      <div class="mb-2 font-medium">做题方法</div>
      <p class="whitespace-pre-wrap break-words leading-7">
        {{ question.method }}
      </p>
    </div>
    <div v-if="question.pitfall">
      <div class="mb-2 font-medium">易错点</div>
      <p class="whitespace-pre-wrap break-words leading-7">
        {{ question.pitfall }}
      </p>
    </div>
    <div v-if="question.solution_code">
      <div class="mb-2 font-medium">参考解答</div>
      <pre
        class="max-w-full overflow-x-auto rounded-lg bg-(--color-surface-1) p-3 text-sm leading-6"
        >{{ question.solution_code }}</pre
      >
    </div>
  </div>
</template>
