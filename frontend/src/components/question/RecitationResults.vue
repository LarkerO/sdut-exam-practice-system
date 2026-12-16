<script setup lang="ts">
import StudyEmpty from './StudyEmpty.vue'
import { computed } from 'vue'
import type { RecitationUnit } from '@/types/recitation'
import { getRecitationPlainText } from '@/utils/recitation-markdown'

const props = defineProps<{ units: RecitationUnit[]; keyword: string }>()
defineEmits<{ open: [unit: string, entry: number] }>()

const entries = computed(() =>
  props.units.flatMap((unit) =>
    unit.entries.map((entry, index) => ({
      unit,
      index,
      title: entry.title,
      text: getRecitationPlainText(entry.content, entry.markdown).replace(
        /\s+/g,
        ' ',
      ),
    })),
  ),
)
const results = computed(() => {
  const query = props.keyword.toLowerCase()
  return entries.value.flatMap(({ unit, index, title, text }) => {
    const at = text.toLowerCase().indexOf(query)
    if (
      at < 0 &&
      ![title, unit.title, unit.subject].some((label) =>
        label.toLowerCase().includes(query),
      )
    )
      return []
    const start = Math.max(0, at - 32)
    const end = Math.max(start + 108, at + query.length + 32)
    const match = at < 0 ? '' : text.slice(at, at + query.length)
    return [
      {
        unit,
        index,
        title,
        match,
        before: (start ? '…' : '') + text.slice(start, at < 0 ? end : at),
        after:
          (at < 0 ? '' : text.slice(at + match.length, end)) +
          (end < text.length ? '…' : ''),
      },
    ]
  })
})
</script>

<template>
  <StudyEmpty v-if="!results.length"
    >没有匹配的背诵内容，请尝试其他关键词或科目。</StudyEmpty
  >
  <p v-else role="status" class="mb-3 text-sm text-(--color-base--subtle)">
    找到 {{ results.length }} 条背诵内容
  </p>
  <div class="space-y-3">
    <button
      v-for="item in results"
      :key="item.unit.id + ':' + item.index"
      type="button"
      class="block w-full cursor-pointer space-y-1 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4 text-left break-words transition-colors hover:border-(--color-primary)"
      @click="$emit('open', item.unit.id, item.index)"
    >
      <span class="block text-xs text-(--color-base--subtle)"
        >{{ item.unit.subject }} · {{ item.unit.title }}</span
      >
      <span class="block font-semibold">{{ item.title }}</span>
      <span class="block text-sm leading-relaxed"
        >{{ item.before
        }}<mark
          v-if="item.match"
          class="bg-primary/15 font-semibold text-primary"
          >{{ item.match }}</mark
        >{{ item.after }}</span
      >
    </button>
  </div>
</template>
