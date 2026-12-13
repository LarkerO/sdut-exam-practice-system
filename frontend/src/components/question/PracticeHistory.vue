<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import {
  getPracticeSessions,
  formatDuration,
  type PracticeSession,
} from '@/services/practice-sessions'
import { useQuestionStore } from '@/stores/question'
const emit = defineEmits<{ open: [session: PracticeSession] }>()
const items = ref<PracticeSession[]>([])
const error = ref('')
const questions = useQuestionStore()
async function load() {
  const owner = studyScope()
  try {
    const records = await getPracticeSessions()
    if (owner === studyScope()) items.value = records
  } catch {
    error.value = '无法读取本机刷题记录，请重试'
  }
}
watch(studyRecordVersion, load)
onMounted(load)
</script>
<template>
  <section
    class="mt-3 max-h-[35vh] overflow-y-auto border-t border-(--border-color-base) pt-3"
    aria-label="刷题记录"
  >
    <p class="mb-2 text-xs text-(--color-base--subtle)">
      记录保存在当前浏览器，按账号隔离。旧版单题作答历史仍保留在统计和看题页。
    </p>
    <p v-if="error" role="alert">{{ error }}</p>
    <p
      v-else-if="!items.length"
      class="py-3 text-sm text-(--color-base--subtle)"
    >
      暂无刷题记录
    </p>
    <button
      v-for="item in items"
      :key="item.id"
      class="flex w-full flex-wrap items-center gap-x-4 gap-y-1 border-b border-(--border-color-base) py-3 text-left text-sm hover:bg-(--color-surface-2)"
      @click="emit('open', item)"
    >
      <span class="font-medium"
        >{{
          questions.renderQuestionSubject(
            item.config.course,
            item.config.subject,
          )
        }}
        · {{ item.mode === 'mock' ? '模拟测试' : '即时反馈' }}</span
      >
      <span
        >{{ formatDuration(item.elapsed) }} ·
        {{ Object.keys(item.answers).length }}题</span
      >
      <span class="text-(--color-base--subtle)">{{
        item.submittedAt
          ? `交卷：${new Date(item.submittedAt).toLocaleString()}`
          : `开始：${new Date(item.startedAt).toLocaleString()}`
      }}</span>
      <span class="ml-auto text-(--color-primary)">{{
        item.submittedAt
          ? '查看分析'
          : item.mode === 'mock'
            ? '继续测试'
            : '查看记录'
      }}</span>
    </button>
  </section>
</template>
