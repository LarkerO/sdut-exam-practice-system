<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import StudyEmpty from './StudyEmpty.vue'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import { formatDuration } from '@/services/practice-sessions'
import {
  formatReadingConfigSummary,
  getViewSessions,
  viewSessionVersion,
  type ViewSession,
} from '@/services/view-sessions'
import { useQuestionStore } from '@/stores/question'

const emit = defineEmits<{
  resume: [session: ViewSession]
}>()

const items = ref<ViewSession[]>([])
const error = ref('')
const questions = useQuestionStore()

function load() {
  const owner = studyScope()
  try {
    error.value = ''
    const records = getViewSessions(owner)
    if (owner === studyScope()) items.value = records
  } catch {
    error.value = '无法读取本机背题记录，请重试'
  }
}

function summary(session: ViewSession) {
  return formatReadingConfigSummary(session.config, (type) =>
    questions.renderQuestionType(type),
  )
}

function isCompleted(session: ViewSession) {
  return (
    session.totalQuestions > 0 &&
    session.viewedPids.length >= session.totalQuestions
  )
}

watch([studyRecordVersion, viewSessionVersion], load)
onMounted(load)
</script>

<template>
  <section aria-label="背题记录" class="space-y-3">
    <p class="text-sm text-(--color-base--subtle)">
      记录保存在当前浏览器，按账号隔离。恢复进度后会回到上次阅读的筛选与题目位置。
    </p>
    <p v-if="error" role="alert">{{ error }}</p>
    <StudyEmpty v-else-if="!items.length">暂无背题记录</StudyEmpty>
    <ul v-else class="space-y-3">
      <li v-for="item in items" :key="item.id">
        <UCard
          :ui="{
            root: 'rounded-[10px] bg-(--color-surface-1) ring-(--border-color-base) shadow-none',
          }"
        >
          <div
            class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-3">
                <h2 class="font-semibold">
                  {{
                    questions.renderQuestionSubject(
                      item.config.course,
                      item.config.subject,
                    )
                  }}
                </h2>
                <UBadge color="neutral" variant="soft">背题</UBadge>
                <UBadge
                  v-if="item.config.wrong_only"
                  color="warning"
                  variant="subtle"
                >
                  只看错题
                </UBadge>
                <UBadge
                  :color="isCompleted(item) ? 'success' : 'neutral'"
                  variant="subtle"
                >
                  {{
                    isCompleted(item)
                      ? '已看完'
                      : item.totalQuestions
                        ? `第 ${item.index} / ${item.totalQuestions} 题`
                        : `第 ${item.index} 题`
                  }}
                </UBadge>
              </div>
              <p class="mt-2 text-sm wrap-anywhere text-(--color-base--subtle)">
                {{ summary(item) }}
              </p>
              <p class="mt-2 text-sm text-(--color-base--subtle)">
                {{ formatDuration(item.elapsed) }} · 已看
                {{ item.viewedPids.length }}
                <template v-if="item.totalQuestions">
                  / {{ item.totalQuestions }}
                </template>
                题 · 最近：{{ new Date(item.updatedAt).toLocaleString() }}
              </p>
              <div class="mt-4 flex flex-wrap gap-2">
                <UButton icon="i-lucide-play" @click="emit('resume', item)"
                  >恢复进度</UButton
                >
              </div>
            </div>
          </div>
        </UCard>
      </li>
    </ul>
  </section>
</template>
