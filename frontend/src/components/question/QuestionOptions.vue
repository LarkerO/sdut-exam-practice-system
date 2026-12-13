<script setup lang="ts">
import QuestionContent from './QuestionContent.vue'
import {
  optionLabel,
  questionOptionState,
  type ChoiceOption,
} from '@/services/question-options'
const props = defineProps<{
  options: ChoiceOption[]
  type: number
  choice: string[]
  answer: string[]
  correcting?: boolean
  incorrectChoice?: string[]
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
      data-question-option
      class="question-option w-full text-left disabled:cursor-default"
      :class="questionOptionState(option.id, props)"
      :aria-pressed="choice.includes(String(option.id))"
      :disabled="disabled"
      @click="emit('choose', option.id)"
    >
      <span class="question-option-number">{{
        optionLabel(option, index, type)
      }}</span>
      <QuestionContent
        as="span"
        :copy-code="false"
        class="question-option-content min-w-0 break-words [&_img]:max-w-full"
        :html="option.txt"
      />
    </button>
  </div>
</template>
