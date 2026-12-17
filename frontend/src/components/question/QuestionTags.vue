<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getCatalog, type CatalogQuestion } from '@/services/learning'
import { questionLabels } from '@/utils/question-labels'
const props = defineProps<{
  course: number
  subject: number
  type: number
  types?: number[]
}>()
const categories = defineModel<string[]>('categories', { default: () => [] })
const knowledge = defineModel<string[]>('knowledge', { default: () => [] })
const catalog = ref<CatalogQuestion[]>([])
const available = computed(() =>
  catalog.value.filter(
    (q) =>
      (props.course === 3 || q.course === props.course) &&
      (props.subject === -1 || q.subject === props.subject) &&
      (props.types?.length
        ? props.types.includes(q.type)
        : props.type === -1 || q.type === props.type),
  ),
)
const duplicateLabels = computed(
  () =>
    available.value.length > 0 &&
    available.value.every(
      (q) => (q.category || '') === (q.knowledge_label || ''),
    ),
)
const groups = computed(() => [
  {
    label: duplicateLabels.value ? '知识点/分类' : '知识点',
    key: 'knowledge' as const,
    values: questionLabels(available.value.map((q) => q.knowledge_label)),
  },
  {
    label: '分类',
    key: 'categories' as const,
    values: duplicateLabels.value
      ? []
      : questionLabels(available.value.map((q) => q.category)),
  },
])
function toggle(key: 'knowledge' | 'categories', value: string) {
  if (duplicateLabels.value) categories.value = []
  const model = key === 'knowledge' ? knowledge : categories
  model.value = model.value.includes(value)
    ? model.value.filter((item) => item !== value)
    : [...model.value, value]
}
onMounted(async () => {
  try {
    catalog.value = await getCatalog()
  } catch {
    /* Keep the question page available offline. */
  }
})
</script>
<template>
  <div
    v-if="groups.some((group) => group.values.length)"
    class="question-tags flex w-full min-w-0 shrink-0 flex-col gap-1 border-b border-(--border-color-base)"
  >
    <div
      v-for="group in groups.filter((item) => item.values.length)"
      :key="group.key"
      class="flex min-w-0 flex-wrap items-center gap-2 py-2"
    >
      <span class="mr-1 text-sm text-(--color-base--subtle)">{{
        group.label
      }}</span>
      <UButton
        class="max-w-full whitespace-normal wrap-anywhere text-left"
        color="neutral"
        :variant="
          !(group.key === 'knowledge' ? knowledge : categories).length
            ? 'soft'
            : 'ghost'
        "
        @click="
          group.key === 'knowledge'
            ? ((knowledge = []), duplicateLabels && (categories = []))
            : (categories = [])
        "
        >全部</UButton
      >
      <UButton
        v-for="value in group.values"
        :key="value"
        class="max-w-full whitespace-normal wrap-anywhere text-left"
        :color="
          (group.key === 'knowledge' ? knowledge : categories).includes(value)
            ? 'primary'
            : 'neutral'
        "
        :variant="
          (group.key === 'knowledge' ? knowledge : categories).includes(value)
            ? 'soft'
            : 'ghost'
        "
        :aria-pressed="
          (group.key === 'knowledge' ? knowledge : categories).includes(value)
        "
        @click="toggle(group.key, value)"
        >{{ value }}</UButton
      >
    </div>
  </div>
</template>
