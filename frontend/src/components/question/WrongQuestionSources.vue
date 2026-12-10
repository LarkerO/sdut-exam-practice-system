<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  getWrongQuestions,
  type WrongQuestion,
} from '@/services/wrong-questions'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
const props = defineProps<{ pid: string }>()
const sources = ref<WrongQuestion['sources']>([])
let version = 0
watch(
  [() => props.pid, studyRecordVersion],
  async () => {
    const request = ++version
    const owner = studyScope()
    try {
      const items = await getWrongQuestions(owner)
      if (request === version && owner === studyScope())
        sources.value =
          items.find((item) => item.pid === props.pid)?.sources || []
    } catch {
      if (request === version) sources.value = []
    }
  },
  { immediate: true },
)
</script>
<template>
  <div
    v-if="sources.length"
    class="my-3 flex flex-wrap items-center gap-2 text-xs text-(--color-base--subtle)"
  >
    <span>收录来源</span>
    <UBadge v-if="sources.includes('practice')" color="neutral" variant="soft"
      >刷题／收藏</UBadge
    >
    <UBadge v-if="sources.includes('memory')" color="neutral" variant="soft"
      >记忆错题</UBadge
    >
    <span v-if="sources.includes('memory')"
      >记忆错题需在记忆模式中独立答对后移除</span
    >
  </div>
</template>
