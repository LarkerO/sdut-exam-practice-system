<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getCatalog, type CatalogQuestion } from '@/services/learning'
const props = defineProps<{ course: number; subject: number; type: number }>()
const categories = defineModel<string[]>('categories', { default: () => [] })
const knowledge = defineModel<string[]>('knowledge', { default: () => [] })
const catalog = ref<CatalogQuestion[]>([])
const available = computed(() =>
  catalog.value.filter(
    (q) =>
      (props.course === 3 || q.course === props.course) &&
      (props.subject === -1 || q.subject === props.subject) &&
      (props.type === -1 || q.type === props.type),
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
    values: [
      ...new Set(
        available.value
          .map((q) => q.knowledge_label)
          .filter((value): value is string => Boolean(value)),
      ),
    ],
  },
  {
    label: '分类',
    key: 'categories' as const,
    values: duplicateLabels.value
      ? []
      : [
          ...new Set(
            available.value
              .map((q) => q.category)
              .filter((value): value is string => Boolean(value)),
          ),
        ],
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
    class="question-tags flex w-full min-w-0 shrink-0 flex-col gap-1 border-b border-(--border-color-base) px-3 py-1.5 sm:px-5"
  >
    <UScrollArea
      v-for="group in groups.filter((item) => item.values.length)"
      :key="group.key"
      orientation="horizontal"
      class="w-full min-w-0"
      :ui="{
        viewport: 'flex min-w-max items-center gap-1.5 whitespace-nowrap',
      }"
    >
      <template v-if="group.values.length">
        <span class="mr-1 shrink-0 text-xs text-(--color-base--subtle)">{{
          group.label
        }}</span>
        <UButton
          class="shrink-0 whitespace-nowrap"
          size="xs"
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
          class="shrink-0 whitespace-nowrap"
          size="xs"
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
      </template>
    </UScrollArea>
  </div>
</template>
