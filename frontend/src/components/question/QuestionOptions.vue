<script setup lang="ts">
interface QuestionOption {
  id: number
  txt: string
  xx?: string
}
defineProps<{
  options: QuestionOption[]
  type: number
  choice: string[]
  answer: string[]
  showAnswer?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ choose: [id: number] }>()
</script>
<template>
  <div class="question-options" role="group" aria-label="答案选项">
    <button
      v-for="(option, index) in options"
      :key="option.id"
      type="button"
      class="question-option w-full text-left disabled:cursor-default"
      :class="{
        selected: choice.includes(String(option.id)),
        answer: showAnswer && answer.includes(String(option.id)),
        error:
          showAnswer &&
          !answer.includes(String(option.id)) &&
          choice.includes(String(option.id)),
      }"
      :aria-pressed="choice.includes(String(option.id))"
      :disabled="disabled"
      @click="emit('choose', option.id)"
    >
      <span class="question-option-number">{{
        type === 2
          ? option.txt === '对'
            ? 'T'
            : 'F'
          : option.xx || String.fromCharCode(65 + index)
      }}</span>
      <span
        class="question-option-content min-w-0 break-words [&_img]:max-w-full"
        v-html="option.txt"
      />
    </button>
  </div>
</template>
