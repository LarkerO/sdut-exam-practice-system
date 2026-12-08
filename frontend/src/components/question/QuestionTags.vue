<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { getCatalog, type CatalogQuestion } from '@/services/learning'
const props = defineProps<{ course: number; subject: number; type: number }>()
const categories = defineModel<string[]>('categories', { default: () => [] })
const knowledge = defineModel<string[]>('knowledge', { default: () => [] })
const catalog = ref<CatalogQuestion[]>([])
const available = computed(() =>
  catalog.value.filter(
    (q) =>
      (props.course === 3 || q.course === props.course) &&
      q.subject === props.subject &&
      (props.type === -1 || q.type === props.type),
  ),
)
const groups = computed(() => [
  {
    label: '知识点',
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
    values: [
      ...new Set(
        available.value
          .map((q) => q.category)
          .filter((value): value is string => Boolean(value)),
      ),
    ],
  },
])
function toggle(key: 'knowledge' | 'categories', value: string) {
  const model = key === 'knowledge' ? knowledge : categories
  model.value = model.value.includes(value)
    ? model.value.filter((item) => item !== value)
    : [...model.value, value]
}
watch(
  () => [props.course, props.subject, props.type],
  () => {
    categories.value = []
    knowledge.value = []
  },
)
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
    class="question-tags flex max-h-32 w-full shrink-0 flex-col gap-2 overflow-y-auto border-b border-(--border-color-base) px-5 py-2"
  >
    <div
      v-for="group in groups"
      :key="group.key"
      class="flex flex-wrap items-center gap-1.5"
    >
      <template v-if="group.values.length">
        <span class="mr-1 text-xs text-(--color-base--subtle)">{{
          group.label
        }}</span>
        <UButton
          size="xs"
          color="neutral"
          :variant="
            !(group.key === 'knowledge' ? knowledge : categories).length
              ? 'soft'
              : 'ghost'
          "
          @click="
            group.key === 'knowledge' ? (knowledge = []) : (categories = [])
          "
          >全部</UButton
        >
        <UButton
          v-for="value in group.values"
          :key="value"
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
    </div>
  </div>
</template>
