<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { STUDY_ROOM_NAME_PRESETS } from '@/services/peer-assets'
import { useQuestionStore } from '@/stores/question'

const props = defineProps<{
  open: boolean
  mode: 'create' | 'rename'
  initialName?: string
  initialSubject?: string
  saving: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  submit: [payload: { name: string; subjectLabel: string }]
}>()

const ALL_SUBJECTS = '__all__'
const questionStore = useQuestionStore()
const name = ref('')
const subjectLabel = ref(ALL_SUBJECTS)

const subjectOptions = computed(() => {
  const all = [
    ...(questionStore.questionInfo.cultural_lesson || []),
    ...(questionStore.questionInfo.profession_lesson || []),
  ]
  const names = [
    ...new Set(all.map((item) => item.name.replace(/_V\d+$/i, ''))),
  ]
  return [
    { label: '不限科目（综合复习）', value: ALL_SUBJECTS },
    ...names.map((label) => ({ label, value: label })),
  ]
})

watch(
  () => [props.open, props.initialName, props.initialSubject] as const,
  ([isOpen, initName, initSubject]) => {
    if (!isOpen) return
    name.value = initName || ''
    subjectLabel.value = initSubject || ALL_SUBJECTS
  },
  { immediate: true },
)

const trimmedName = computed(() => name.value.trim())
const canSubmit = computed(() => {
  const len = [...trimmedName.value].length
  return len >= 2 && len <= 20 && !props.saving
})

function handleSubmit() {
  if (!canSubmit.value) return
  emit('submit', {
    name: trimmedName.value,
    subjectLabel: subjectLabel.value === ALL_SUBJECTS ? '' : subjectLabel.value,
  })
}
</script>

<template>
  <UModal
    :open="open"
    :dismissible="!saving"
    :title="mode === 'create' ? '新建公共自习室' : '重命名自习室'"
    :description="
      mode === 'create'
        ? '给公共自习室起个名字，同学可自由加入同房专注复习；无人自习 30 分钟后自动关闭。'
        : '修改当前公共自习室的名称与复习科目标签。'
    "
    :ui="{ content: 'max-w-md' }"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-4">
        <UFormField
          label="自习室名称"
          description="2–20 个字符，例如课程冲刺房或自习小队名称。"
        >
          <UInput
            v-model="name"
            maxlength="20"
            size="md"
            placeholder="例如：高数期末冲刺房"
            class="w-full"
            @keydown.enter.prevent="handleSubmit"
          />
          <div v-if="mode === 'create'" class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="preset in STUDY_ROOM_NAME_PRESETS"
              :key="preset"
              type="button"
              class="rounded-full border border-(--border-color-base--darker) bg-(--color-surface-1) px-2.5 py-0.5 text-xs text-(--color-base--subtle) transition-colors hover:border-(--color-primary) hover:text-(--color-primary) cursor-pointer"
              @click="name = preset"
            >
              {{ preset }}
            </button>
          </div>
        </UFormField>

        <UFormField
          label="复习科目（可选）"
          description="方便同科目同学快速找到房间。"
        >
          <USelect
            v-model="subjectLabel"
            :items="subjectOptions"
            value-key="value"
            label-key="label"
            size="md"
            class="w-full"
          />
        </UFormField>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          size="md"
          :disabled="saving"
          @click="emit('update:open', false)"
        >
          取消
        </UButton>
        <UButton
          color="primary"
          variant="solid"
          size="md"
          :loading="saving"
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          {{ mode === 'create' ? '创建并加入' : '保存修改' }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
