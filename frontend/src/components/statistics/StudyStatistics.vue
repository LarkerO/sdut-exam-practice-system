<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import {
  getCatalog,
  getAttempts,
  type CatalogQuestion,
  type PracticeAttempt,
} from '@/services/learning'
import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'

const user = useUserStore()
const questions = useQuestionStore()
const catalog = ref<CatalogQuestion[]>([])
const attempts = ref<PracticeAttempt[]>([])
const completed = ref(new Set<string>())
const starred = ref(new Set<string>())
const subjects = ref<string[]>([])
const types = ref<number[]>([])
function resetFilters() {
  subjects.value = []
  types.value = []
}
const loading = ref(false)
const error = ref('')
const cached = ref(false)
const hasAccountRecords = computed(() => {
  void studyRecordVersion.value
  return studyScope() !== 'guest'
})
const typeItems = [
  ...[0, 1, 2, 3, 4, 8, 10, 11].map((value) => ({
    value,
    label: questions.renderQuestionType(value)!,
  })),
]
const subjectName = (question: CatalogQuestion) =>
  questions.renderQuestionSubject(question.course, question.subject) ||
  '其他科目'
const subjectItems = computed(() => {
  const order = new Map(
    questions.questionInfo.cultural_lesson.map((lesson, index) => [
      `1:${lesson.subject}`,
      index,
    ]),
  )
  return [
    ...new Map(
      catalog.value.map((question) => [
        `${question.course}:${question.subject}`,
        {
          label: subjectName(question),
          value: `${question.course}:${question.subject}`,
        },
      ]),
    ).values(),
  ].sort(
    (a, b) =>
      (order.get(a.value) ?? order.size) - (order.get(b.value) ?? order.size),
  )
})
const selected = computed(() =>
  catalog.value.filter(
    (question) =>
      (!subjects.value.length ||
        subjects.value.includes(`${question.course}:${question.subject}`)) &&
      (!types.value.length || types.value.includes(question.type)),
  ),
)
const selectedPids = computed(
  () => new Set(selected.value.map((question) => question.pid)),
)
const selectedAttempts = computed(() =>
  attempts.value.filter((attempt) => selectedPids.value.has(attempt.pid)),
)
const doneCount = computed(
  () =>
    selected.value.filter((question) => completed.value.has(question.pid))
      .length,
)
const starCount = computed(
  () =>
    selected.value.filter((question) => starred.value.has(question.pid)).length,
)
const correctCount = computed(
  () => selectedAttempts.value.filter((attempt) => attempt.correct).length,
)
const accuracy = (correct: number, count: number) =>
  count ? `${((100 * correct) / count).toFixed(1)}%` : '—'
const progress = computed(() =>
  selected.value.length
    ? Math.min(100, (100 * doneCount.value) / selected.value.length)
    : 0,
)
const localDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const days = computed(() =>
  Array.from({ length: 14 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - 13 + index)
    const key = localDay(date)
    const records = selectedAttempts.value.filter(
      (attempt) => localDay(new Date(attempt.answered_at)) === key,
    )
    const correct = records.filter((attempt) => attempt.correct).length
    return {
      key,
      label: `${date.getMonth() + 1}/${date.getDate()}`,
      count: records.length,
      correct,
      incorrect: records.length - correct,
    }
  }),
)
const maxDay = computed(() =>
  Math.max(1, ...days.value.map((day) => day.count)),
)
const categories = computed(() => {
  const groups = new Map<
    string,
    {
      key: string
      name: string
      subject: string
      pids: Set<string>
      done: number
      attempts: number
      incorrect: number
    }
  >()
  const pidGroups = new Map<string, string>()
  for (const question of selected.value) {
    const name = question.category || '未分类'
    const key = `${question.course}:${question.subject}:${name}`
    if (!groups.has(key))
      groups.set(key, {
        key,
        name,
        subject: subjectName(question),
        pids: new Set(),
        done: 0,
        attempts: 0,
        incorrect: 0,
      })
    const group = groups.get(key)!
    group.pids.add(question.pid)
    if (completed.value.has(question.pid)) group.done++
    pidGroups.set(question.pid, key)
  }
  for (const attempt of selectedAttempts.value) {
    const group = groups.get(pidGroups.get(attempt.pid)!)
    if (group) {
      group.attempts++
      if (!attempt.correct) group.incorrect++
    }
  }
  return [...groups.values()].sort(
    (a, b) =>
      (b.attempts ? b.incorrect / b.attempts : -1) -
        (a.attempts ? a.incorrect / a.attempts : -1) || b.attempts - a.attempts,
  )
})
let loadVersion = 0
async function loadRecords() {
  const version = ++loadVersion
  const owner = studyScope()
  const [history, progress, stars] = await Promise.all([
    getAttempts(),
    user.getAllProgress(),
    user.getFolderContent(),
  ])
  if (version !== loadVersion || owner !== studyScope()) return
  attempts.value = history
  completed.value = new Set(progress.map((item) => item.pid))
  starred.value = new Set(stars.map((item) => item.pid))
}
async function refresh() {
  loading.value = true
  error.value = ''
  try {
    // Render local data first; cloud recovery must not hide it.
    await loadRecords()
    const loadCatalog = getCatalog().then((bank) => {
      catalog.value = bank
    })
    const sync =
      user.readLogin() && user.setting.auto_sync_data
        ? user.syncAll()
        : Promise.resolve()
    const results = await Promise.allSettled([loadCatalog, sync])
    if (results[0].status === 'rejected') throw results[0].reason
    await loadRecords()
  } catch {
    error.value = '统计暂不可用，请检查网络或浏览器存储后重试。'
  } finally {
    loading.value = false
  }
}
watch(studyRecordVersion, () => {
  void loadRecords().catch(() => {
    cached.value = true
  })
})
watch(
  () => user.syncState,
  (state) => {
    cached.value = state !== 'idle'
  },
  { immediate: true },
)
onMounted(refresh)
</script>

<template>
  <section class="space-y-6 text-(--color-base)">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-(--color-base--subtle)">
        {{
          hasAccountRecords
            ? cached || !user.login.isLogged || !user.setting.auto_sync_data
              ? '当前显示本机记录，云端同步尚未完成。'
              : '当前账号的学习记录，已同步云端。'
            : '访客记录保存在本机浏览器，登录后使用独立账号记录。'
        }}
      </p>
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-refresh-cw"
        :loading="loading"
        @click="refresh"
        >刷新统计</UButton
      >
    </div>
    <UAlert v-if="error" color="error" variant="soft" :description="error" />
    <div class="flex flex-wrap gap-3">
      <USelect
        v-model="subjects"
        multiple
        placeholder="所有科目"
        :items="subjectItems"
        aria-label="统计科目"
        class="w-44"
      />
      <USelect
        v-model="types"
        multiple
        placeholder="所有题型"
        :items="typeItems"
        aria-label="统计题型"
        class="w-36"
      />
      <UButton
        v-if="subjects.length || types.length"
        variant="ghost"
        color="neutral"
        @click="resetFilters"
        >重置筛选</UButton
      >
    </div>
    <div class="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-live="polite">
      <div
        class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4"
      >
        <p class="text-sm text-(--color-base--subtle)">题库完成进度</p>
        <p class="my-2 text-2xl font-semibold">{{ progress.toFixed(1) }}%</p>
        <p class="text-xs text-(--color-base--subtle)">
          {{ doneCount }} / {{ selected.length }} 题
        </p>
        <UProgress :model-value="progress" class="mt-3" aria-label="完成进度" />
      </div>
      <div
        class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4"
      >
        <p class="text-sm text-(--color-base--subtle)">累计作答</p>
        <p class="my-2 text-2xl font-semibold">{{ selectedAttempts.length }}</p>
        <p class="text-xs text-(--color-base--subtle)">重复练习分别计次</p>
      </div>
      <div
        class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4"
      >
        <p class="text-sm text-(--color-base--subtle)">作答正确率</p>
        <p class="my-2 text-2xl font-semibold">
          {{ accuracy(correctCount, selectedAttempts.length) }}
        </p>
        <p class="text-xs text-(--color-base--subtle)">
          答对 {{ correctCount }} 次 · 含主观题自评
        </p>
      </div>
      <div
        class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4"
      >
        <p class="text-sm text-(--color-base--subtle)">收藏题目</p>
        <p class="my-2 text-2xl font-semibold">{{ starCount }}</p>
        <p class="text-xs text-(--color-base--subtle)">当前收录的题目</p>
      </div>
    </div>
    <section
      class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4"
    >
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-base font-semibold">近 14 天作答趋势</h2>
        <div
          class="flex flex-wrap items-center gap-3 text-xs text-(--color-base--subtle)"
        >
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2 rounded-xs bg-success/85" aria-hidden="true" />
            答对
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2 rounded-xs bg-error/85" aria-hidden="true" />
            答错
          </span>
          <span>按当前设备时区统计</span>
        </div>
      </div>
      <div v-if="selectedAttempts.length" class="overflow-x-auto">
        <div
          class="flex min-w-[430px] items-end gap-2"
          role="img"
          :aria-label="
            days
              .map(
                (day) =>
                  `${day.key} 作答 ${day.count} 次，答对 ${day.correct} 次，答错 ${day.incorrect} 次`,
              )
              .join('；')
          "
        >
          <div
            v-for="day in days"
            :key="day.key"
            class="flex min-w-0 flex-1 flex-col items-center gap-2"
            :title="`${day.key}：作答 ${day.count} 次，答对 ${day.correct} 次，答错 ${day.incorrect} 次`"
          >
            <span class="text-xs text-(--color-base--subtle)">{{
              day.count
            }}</span>
            <div class="flex h-28 w-full items-end justify-center">
              <div
                v-if="day.count"
                class="flex w-full max-w-7 flex-col overflow-hidden rounded-t"
                :style="{
                  height: `${Math.max(4, (100 * day.count) / maxDay)}%`,
                }"
              >
                <div
                  v-if="day.incorrect"
                  class="w-full bg-error/85"
                  :style="{ flex: `${day.incorrect} 0 0%` }"
                />
                <div
                  v-if="day.correct"
                  class="w-full bg-success/85"
                  :style="{ flex: `${day.correct} 0 0%` }"
                />
              </div>
              <div
                v-else
                class="h-[2%] w-full max-w-7 rounded-t bg-(--color-primary)/15"
              />
            </div>
            <span class="text-[10px] text-(--color-base--subtle)">{{
              day.label
            }}</span>
          </div>
        </div>
      </div>
      <p v-else class="py-8 text-center text-sm text-(--color-base--subtle)">
        还没有作答记录，完成一道题后再来看看。
      </p>
    </section>
    <section>
      <h2 class="mb-2 text-base font-semibold">分类复习</h2>
      <p class="mb-4 text-xs leading-6 text-(--color-base--subtle)">
        优先展示作答错误率较高的分类，样本数为累计作答次数。手动标记完成和历史进度不计入正确率。
      </p>
      <div
        class="overflow-x-auto rounded-[10px] border border-(--border-color-base)"
      >
        <table class="w-full min-w-[480px] text-left text-sm">
          <thead class="bg-(--color-surface-2) text-(--color-base--subtle)">
            <tr>
              <th class="p-3 font-medium">科目／分类</th>
              <th class="p-3 font-medium">完成</th>
              <th class="p-3 font-medium">作答次数</th>
              <th class="p-3 font-medium">正确率</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-(--border-color-base)">
            <tr v-for="row in categories" :key="row.key">
              <td class="p-3">
                <p>{{ row.name }}</p>
                <p class="mt-1 text-xs text-(--color-base--subtle)">
                  {{ row.subject }}
                </p>
              </td>
              <td class="p-3">{{ row.done }} / {{ row.pids.size }}</td>
              <td class="p-3">{{ row.attempts }}</td>
              <td class="p-3">
                {{ accuracy(row.attempts - row.incorrect, row.attempts) }}
              </td>
            </tr>
            <tr v-if="!categories.length">
              <td
                colspan="4"
                class="p-8 text-center text-(--color-base--subtle)"
              >
                {{ loading ? '正在加载…' : '当前筛选下暂无题目。' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>
