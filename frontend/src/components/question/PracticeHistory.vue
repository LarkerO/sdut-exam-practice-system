<script setup lang="ts">
import StudyEmpty from './StudyEmpty.vue'
import { onMounted, ref, watch } from 'vue'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import {
  getPracticeSessions,
  formatDuration,
  type PracticeSession,
} from '@/services/practice-sessions'
import { useQuestionStore } from '@/stores/question'
const emit = defineEmits<{
  open: [session: PracticeSession]
  resume: [session: PracticeSession]
}>()
const items = ref<PracticeSession[]>([])
const error = ref('')
const questions = useQuestionStore()
async function load() {
  const owner = studyScope()
  items.value = []
  try {
    error.value = ''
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
  <section aria-label="刷题记录" class="space-y-3">
    <p class="text-sm text-(--color-base--subtle)">
      记录保存在当前浏览器，按账号隔离。旧版单题作答历史仍保留在统计和看题页。
    </p>
    <p v-if="error" role="alert">{{ error }}</p>
    <StudyEmpty v-else-if="!items.length">暂无刷题记录</StudyEmpty>
    <ul v-else class="space-y-3">
      <li v-for="item in items" :key="item.id">
        <UCard
          :ui="{
            root: 'rounded-[10px] bg-(--color-surface-1) ring-(--border-color-base) shadow-none',
          }"
        >
          <div class="flex flex-wrap items-center gap-3">
            <h2 class="font-semibold">
              {{
                questions.renderQuestionSubject(
                  item.config.course,
                  item.config.subject,
                )
              }}
            </h2>
            <UBadge color="neutral" variant="soft">{{
              item.mode === 'mock' ? '模拟测试' : '即时反馈'
            }}</UBadge>
            <UBadge v-if="item.conflictCopy" color="warning" variant="soft">
              多页面保存的副本
            </UBadge>
            <UBadge
              :color="item.submittedAt ? 'success' : 'neutral'"
              variant="subtle"
              >{{ item.submittedAt ? '已完成' : '未完成' }}</UBadge
            >
          </div>
          <p class="mt-3 text-sm text-(--color-base--subtle)">
            {{ formatDuration(item.elapsed) }} · 已答
            {{
              new Set([
                ...Object.keys(item.answers),
                ...Object.keys(item.results),
              ]).size
            }}
            题 ·
            {{
              item.submittedAt
                ? `交卷：${new Date(item.submittedAt).toLocaleString()}`
                : `开始：${new Date(item.startedAt).toLocaleString()}`
            }}
          </p>
          <div class="mt-4 flex flex-wrap gap-2">
            <UButton
              color="neutral"
              variant="outline"
              icon="i-lucide-chart-no-axes-combined"
              :disabled="!item.questions.length"
              @click="emit('open', item)"
              >查看分析</UButton
            >
            <UButton
              v-if="!item.submittedAt"
              icon="i-lucide-play"
              @click="emit('resume', item)"
              >恢复进度</UButton
            >
          </div>
        </UCard>
      </li>
    </ul>
  </section>
</template>
