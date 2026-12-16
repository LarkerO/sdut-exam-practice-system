<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

const props = defineProps<{
  index: number
  total: number
  direct?: boolean
  busy?: boolean
  nextIndex?: number
}>()
const emit = defineEmits<{ back: []; navigate: [index: number] }>()
const editing = ref(false)
const draft = ref('')
const invalid = ref(false)
const input = ref<{ inputRef?: HTMLInputElement } | null>(null)
async function edit() {
  draft.value = String(props.index)
  invalid.value = false
  editing.value = true
  await nextTick()
  input.value?.inputRef?.focus()
  input.value?.inputRef?.select()
}
function update(value: string | number) {
  draft.value = String(value).replace(/\D/g, '')
  const field = input.value?.inputRef
  if (field && field.value !== draft.value) field.value = draft.value
  invalid.value = false
}
function jump() {
  const index = Number(draft.value)
  if (!Number.isSafeInteger(index) || index < 1 || index > props.total) {
    invalid.value = true
    return
  }
  editing.value = false
  emit('navigate', index)
}
watch(
  () => props.index,
  () => {
    editing.value = false
  },
)
</script>

<template>
  <div class="flex shrink-0 items-center gap-1 sm:gap-2">
    <UButton
      icon="i-lucide-arrow-left"
      color="neutral"
      variant="ghost"
      size="md"
      class="size-9 justify-center p-1.5"
      :ui="{ leadingIcon: 'size-6' }"
      aria-label="返回选择科目"
      title="返回选择科目"
      @click="emit('back')"
    />
    <template v-if="!direct">
      <UButton
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="ghost"
        size="md"
        class="size-9 justify-center p-1.5"
        :ui="{ leadingIcon: 'size-6' }"
        aria-label="上一题"
        title="上一题"
        :disabled="busy || index <= 1"
        @click="emit('navigate', index - 1)"
      />
      <UInput
        v-if="editing"
        ref="input"
        :model-value="draft"
        size="sm"
        class="w-24"
        inputmode="numeric"
        pattern="[0-9]*"
        aria-label="输入题号"
        :color="invalid ? 'error' : 'primary'"
        :aria-invalid="invalid"
        :title="
          invalid ? `请输入 1 到 ${total} 之间的题号` : '输入题号后按回车跳转'
        "
        @update:model-value="update"
        @keydown.enter.stop.prevent="jump"
        @keydown.esc.stop.prevent="editing = false"
        @blur="editing = false"
      />
      <button
        v-else
        type="button"
        class="min-w-24 cursor-text whitespace-pre rounded-md px-1 py-2 text-center text-sm font-medium text-(--color-base) hover:bg-(--border-color-base)"
        :aria-label="`跳转题号，当前第 ${index} 题，共 ${total} 题`"
        @click="edit"
      >
        {{ index }}{{ '  /  ' }}{{ total }}
      </button>
      <UButton
        icon="i-lucide-chevron-right"
        color="neutral"
        variant="ghost"
        size="md"
        class="size-9 justify-center p-1.5"
        :ui="{ leadingIcon: 'size-6' }"
        aria-label="下一题"
        title="下一题"
        :disabled="
          busy || (nextIndex !== undefined ? !nextIndex : index >= total)
        "
        @click="emit('navigate', nextIndex ?? index + 1)"
      />
    </template>
    <span v-else class="text-xs text-(--color-base--subtle)">单题模式</span>
  </div>
</template>
