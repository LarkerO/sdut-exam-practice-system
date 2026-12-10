<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { RecitationUnit } from '@/types/recitation'
interface DirectoryItem {
  id: string
  label: string
  unitId: string
  entry?: number
  children?: DirectoryItem[]
}
const props = defineProps<{
  units: RecitationUnit[]
  unitId: string
  entry: number
}>()
const emit = defineEmits<{ select: [unitId: string, entry: number] }>()
const items = computed<DirectoryItem[]>(() =>
  props.units.map((unit) => ({
    id: unit.id,
    unitId: unit.id,
    label: unit.title,
    children: unit.entries.map((entry, index) => ({
      id: `${unit.id}:${index}`,
      unitId: unit.id,
      entry: index,
      label: entry.title,
    })),
  })),
)
const selected = computed(
  () =>
    items.value.find((unit) => unit.id === props.unitId)?.children?.[
      props.entry
    ],
)
const expanded = ref<string[]>([props.unitId])
watch(
  () => props.unitId,
  (id) => {
    if (!expanded.value.includes(id)) expanded.value.push(id)
  },
)
function choose(item?: DirectoryItem) {
  if (item?.entry !== undefined) emit('select', item.unitId, item.entry)
}
</script>
<template>
  <UTree
    v-model:expanded="expanded"
    :items="items"
    :model-value="selected"
    :get-key="(item: DirectoryItem) => item.id"
    :ui="{
      link: 'items-start text-left',
      linkLabel: 'whitespace-normal break-words',
    }"
    aria-label="当前科目背诵目录"
    @update:model-value="choose"
  />
</template>
