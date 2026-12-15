<script setup lang="ts">
import { ref, watch } from 'vue'
import QuestionExplanation from './QuestionExplanation.vue'

const props = defineProps<{
  deferred?: boolean
  modelValue?: string[]
  review?: boolean
  reviewCorrect?: boolean | null
  disabled?: boolean
  question: {
    type: number
    answer: string[]
    explanation?: string
    solution_code?: string
    method?: string
    pitfall?: string
  }
}>()
const emit = defineEmits<{
  graded: [correct: boolean, answer?: string[]]
  'update:modelValue': [answer: string[]]
}>()
const draft = ref(props.modelValue?.[0] || '')
const revealed = ref(Boolean(props.review))
const graded = ref(false)
const result = ref<boolean | null>(
  props.review ? (props.reviewCorrect ?? null) : null,
)
watch(
  () => props.modelValue,
  (value) => {
    if (props.deferred) draft.value = value?.[0] || ''
  },
)
watch(draft, (value) => {
  if (
    props.deferred &&
    !props.review &&
    value !== (props.modelValue?.[0] || '')
  )
    emit('update:modelValue', [value])
})
watch(
  () => props.review,
  (value) => {
    if (props.deferred) {
      revealed.value = Boolean(value)
      result.value = value ? (props.reviewCorrect ?? null) : null
    }
  },
)
const normalize = (value: string) =>
  value.trim().toLocaleLowerCase().replace(/\s+/g, '')
const reveal = () => {
  revealed.value = true
  if (props.question.type === 3) {
    graded.value = true
    result.value = props.question.answer.some(
      (answer) => normalize(answer) === normalize(draft.value),
    )
    emit('graded', result.value, [draft.value])
  }
}
const grade = (correct: boolean) => {
  graded.value = true
  result.value = correct
  emit('graded', correct, [draft.value])
}
</script>

<template>
  <div class="mt-4 space-y-3">
    <label class="block text-sm text-(--color-base--subtle)">
      {{
        question.type === 3 ? '填写答案' : '先独立思考，可在这里记录解题过程'
      }}
      <UTextarea
        v-model="draft"
        :rows="question.type === 3 ? 2 : 6"
        :disabled="revealed || disabled"
        class="mt-2 w-full"
        :aria-label="question.type === 3 ? '填写答案' : '解题过程'"
      />
    </label>
    <UButton
      v-if="!revealed && !deferred"
      @click="reveal"
      :disabled="question.type === 3 && !draft.trim()"
    >
      {{ question.type === 3 ? '检查答案' : '查看参考答案与解析' }}
    </UButton>
    <QuestionExplanation v-if="revealed" :question="question" />
    <p
      v-if="result !== null"
      role="status"
      class="text-sm"
      :class="result ? 'text-success' : 'text-error'"
    >
      {{ result ? '回答正确' : '本题需再复习' }}
    </p>
    <div
      v-if="revealed && question.type === 4 && !graded && !deferred"
      class="flex flex-wrap gap-2"
    >
      <UButton @click="grade(true)">我做对了</UButton>
      <UButton color="neutral" variant="soft" @click="grade(false)"
        >我做错了</UButton
      >
    </div>
  </div>
</template>
