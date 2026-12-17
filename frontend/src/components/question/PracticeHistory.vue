<script setup lang="ts">
import StudyEmpty from './StudyEmpty.vue'
import AnimatedNumber from '../statistics/AnimatedNumber.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import {
  accuracyColorFor,
  computeSessionScore,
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
const entries = computed(() =>
  items.value.map((item) => ({
    item,
    pendingMock: item.mode === 'mock' && !item.submittedAt,
    score:
      item.mode === 'instant' || item.submittedAt
        ? computeSessionScore(item)
        : null,
  })),
)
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
      <li v-for="{ item, score, pendingMock } in entries" :key="item.id">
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
                <UBadge color="neutral" variant="soft">{{
                  item.mode === 'mock' ? '模拟测试' : '即时反馈'
                }}</UBadge>
                <UBadge
                  v-if="item.examBlueprint"
                  color="primary"
                  variant="subtle"
                  size="sm"
                >
                  标准卷
                </UBadge>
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
            </div>

            <div v-if="score" class="w-full shrink-0 sm:w-44">
              <div class="flex items-baseline gap-1.5 leading-tight">
                <span
                  class="text-4xl font-semibold tabular-nums text-(--color-base--emphasized)"
                >
                  <AnimatedNumber
                    :value="score.weighted ? score.earned : score.percentage"
                    :decimals="score.weighted ? 0 : 1"
                    :suffix="score.weighted ? '' : '%'"
                  />
                </span>
                <span
                  v-if="score.weighted"
                  class="text-sm text-(--color-base--subtle)"
                >
                  / {{ score.total }} 分
                </span>
              </div>
              <div
                class="history-accuracy-track"
                role="progressbar"
                :aria-label="
                  score.weighted
                    ? '模拟测试得分占比'
                    : item.mode === 'mock'
                      ? '模拟测试正确率'
                      : '刷题正确率'
                "
                :aria-valuenow="Math.round(score.percentage)"
                aria-valuemin="0"
                aria-valuemax="100"
                :style="{
                  '--accuracy-color': accuracyColorFor(
                    score.percentage,
                    score.gradedCount > 0,
                  ),
                }"
              >
                <div
                  :style="{
                    width: `${Math.min(100, Math.max(0, score.percentage))}%`,
                  }"
                />
              </div>
              <div class="text-xs text-(--color-base--subtle)">
                <template v-if="score.weighted">
                  得分率 {{ score.percentage.toFixed(1) }}% · 对
                  {{ score.correctCount }}/{{ score.totalQuestions }} 题
                </template>
                <template v-else-if="score.gradedCount > 0">
                  正确率 · 对 {{ score.correctCount }}/{{
                    score.gradedCount
                  }}
                  题
                </template>
                <template v-else>正确率</template>
              </div>
            </div>

            <div v-else-if="pendingMock" class="w-full shrink-0 sm:w-44">
              <div class="flex items-baseline gap-1.5 leading-tight">
                <span
                  class="text-4xl font-semibold tabular-nums text-(--color-base--subtle)"
                >
                  —
                </span>
              </div>
              <div
                class="history-accuracy-track"
                role="progressbar"
                aria-label="模拟测试正确率（待交卷）"
                aria-valuenow="0"
                aria-valuemin="0"
                aria-valuemax="100"
                :style="{ '--accuracy-color': 'var(--color-surface-3)' }"
              >
                <div style="width: 0%" />
              </div>
              <div class="text-xs text-(--color-base--subtle)">
                正确率 · 交卷后统计
              </div>
            </div>
          </div>
        </UCard>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.history-accuracy-track {
  height: 8px;
  margin: 6px 0 6px;
  border-radius: 8px;
  overflow: hidden;
  background: color-mix(
    in srgb,
    var(--accuracy-color) 24%,
    var(--color-surface-3)
  );
}

.history-accuracy-track > div {
  height: 100%;
  border-radius: inherit;
  background: var(--accuracy-color);
  transition:
    width 650ms ease-out,
    background-color 300ms ease;
}
</style>
