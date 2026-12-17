<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import dayjs from 'dayjs'
import type {
  CaseResult,
  Example,
  PublicProblem,
  SqlTable,
  Submission,
  SubmissionDetail,
} from '@sdut/oj-contracts'
import OjResultTable from './OjResultTable.vue'
import { verdictMeta } from './oj-meta'

const props = defineProps<{
  problem: PublicProblem | null
  current: SubmissionDetail | null
  history: Submission[]
  historyLoading: boolean
  error: string
  activeTab: 'examples' | 'result' | 'history'
  collapsible?: boolean
}>()

const emit = defineEmits<{
  'update:activeTab': [tab: 'examples' | 'result' | 'history']
  inspect: [submissionId: string]
  remove: [submissionId: string]
  loadCode: [code: string]
  refreshHistory: []
  collapse: []
}>()

const selectedCaseIndex = ref<number | null>(null)

watch(
  () => props.current?.submissionId,
  () => {
    const firstFail = props.current?.results?.find((r) => r.verdict !== 'AC')
    selectedCaseIndex.value =
      firstFail?.index ?? props.current?.results?.[0]?.index ?? null
  },
)

const isSql = computed(() => props.problem?.config.language === 'mysql')

const currentMeta = computed(() =>
  props.current
    ? verdictMeta(props.current.status, props.current.verdict)
    : null,
)

const passedCount = computed(
  () => props.current?.results?.filter((r) => r.verdict === 'AC').length ?? 0,
)
const totalCount = computed(() => props.current?.results?.length ?? 0)
const maxTimeMs = computed(() => {
  if (!props.current?.results?.length) return null
  return Math.max(...props.current.results.map((r) => r.timeMs))
})

const selectedCase = computed<CaseResult | null>(() => {
  if (!props.current?.results?.length) return null
  return (
    props.current.results.find((r) => r.index === selectedCaseIndex.value) ??
    props.current.results[0]
  )
})

const selectedExample = computed<Example | null>(() => {
  if (!selectedCase.value || !props.problem) return null
  return (
    props.problem.examples.find((e) => e.index === selectedCase.value?.index) ??
    null
  )
})

function isSqlTable(value: unknown): value is SqlTable {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    Array.isArray((value as SqlTable).columns) &&
    Array.isArray((value as SqlTable).rows)
  )
}

function formatTime(iso: string): string {
  return dayjs(iso).format('MM-DD HH:mm:ss')
}

function switchTab(tab: 'examples' | 'result' | 'history') {
  emit('update:activeTab', tab)
  if (tab === 'history') emit('refreshHistory')
}

function caseTileClass(verdict: CaseResult['verdict'], selected: boolean) {
  const ring = selected
    ? 'ring-2 ring-(--color-primary) ring-offset-1 ring-offset-(--color-surface-0)'
    : ''
  if (verdict === 'AC') {
    return `${ring} border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300`
  }
  if (verdict === 'CE' || verdict === 'TLE' || verdict === 'PE' || verdict === 'OLE' || verdict === 'MLE') {
    return `${ring} border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300`
  }
  return `${ring} border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300`
}
</script>

<template>
  <div
    class="flex min-h-0 flex-col bg-(--color-surface-1)"
  >
    <div
      class="flex items-center justify-between gap-2 border-b border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1.5"
    >
      <div class="flex flex-wrap items-center gap-1.5" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'examples'"
          class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors"
          :class="
            activeTab === 'examples'
              ? 'border-(--color-primary)/40 bg-(--color-surface-0) font-semibold text-(--color-primary) shadow-xs'
              : 'border-(--border-color-base) bg-(--color-surface-2)/60 font-medium text-(--color-base) hover:bg-(--color-surface-0)'
          "
          @click="switchTab('examples')"
        >
          <UIcon name="i-lucide-flask-conical" class="h-3.5 w-3.5 shrink-0" />
          <span>公开样例</span>
          <span v-if="problem" class="opacity-80">
            ({{ problem.examples.length }})
          </span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'result'"
          class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors"
          :class="
            activeTab === 'result'
              ? 'border-(--color-primary)/40 bg-(--color-surface-0) font-semibold text-(--color-primary) shadow-xs'
              : 'border-(--border-color-base) bg-(--color-surface-2)/60 font-medium text-(--color-base) hover:bg-(--color-surface-0)'
          "
          @click="switchTab('result')"
        >
          <UIcon name="i-lucide-terminal" class="h-3.5 w-3.5 shrink-0" />
          <span>判题结果</span>
          <span
            v-if="currentMeta"
            class="h-1.5 w-1.5 rounded-full"
            :class="{
              'bg-(--success-color)': currentMeta.color === 'success',
              'bg-(--failed-color)': currentMeta.color === 'error',
              'bg-amber-500': currentMeta.color === 'warning',
              'animate-pulse bg-(--color-primary)':
                currentMeta.color === 'primary',
              'bg-(--color-surface-4)': currentMeta.color === 'neutral',
            }"
          />
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'history'"
          class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors"
          :class="
            activeTab === 'history'
              ? 'border-(--color-primary)/40 bg-(--color-surface-0) font-semibold text-(--color-primary) shadow-xs'
              : 'border-(--border-color-base) bg-(--color-surface-2)/60 font-medium text-(--color-base) hover:bg-(--color-surface-0)'
          "
          @click="switchTab('history')"
        >
          <UIcon name="i-lucide-history" class="h-3.5 w-3.5 shrink-0" />
          <span>提交历史</span>
        </button>
      </div>
      <UButton
        v-if="collapsible"
        size="xs"
        color="neutral"
        variant="ghost"
        icon="i-lucide-chevron-down"
        class="hidden lg:inline-flex"
        aria-label="收起排查区"
        title="收起排查区"
        @click="emit('collapse')"
      />
    </div>

    <div class="min-h-0 flex-1 overflow-y-auto bg-(--color-surface-0) p-3 text-xs">
      <div
        v-if="error"
        role="alert"
        class="mb-3 rounded-[8px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-(--failed-color)"
      >
        {{ error }}
      </div>

      <!-- 公开样例 -->
      <div v-if="activeTab === 'examples'" class="space-y-3">
        <div
          v-if="!problem?.examples.length"
          class="py-6 text-center text-(--color-base--subtle)"
        >
          暂无公开样例
        </div>
        <div
          v-for="example in problem?.examples"
          :key="example.index"
          class="space-y-2 rounded-[8px] border border-(--border-color-base) bg-(--color-surface-1)/50 p-2.5"
        >
          <div class="font-medium text-(--color-base--emphasized)">
            样例 {{ example.index }}
          </div>
          <details v-if="example.input.trim()" class="group">
            <summary
              class="cursor-pointer select-none text-(--color-base--subtle) hover:text-(--color-base)"
            >
              {{ isSql ? '查看初始化数据 SQL' : '查看输入' }}
            </summary>
            <pre
              class="mt-1.5 max-h-40 overflow-auto rounded-[6px] border border-(--border-color-base) bg-(--color-surface-0) p-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-(--color-base)"
            >{{ example.input }}</pre>
          </details>
          <OjResultTable
            v-if="isSqlTable(example.expected)"
            :table="example.expected"
            caption="期望结果"
          />
          <div v-else>
            <div class="mb-1 text-(--color-base--subtle)">期望输出</div>
            <pre
              class="max-h-40 overflow-auto rounded-[6px] border border-(--border-color-base) bg-(--color-surface-0) p-2 font-mono text-[11px] whitespace-pre-wrap text-(--color-base)"
            >{{ example.expected }}</pre>
          </div>
        </div>
      </div>

      <!-- 判题结果 -->
      <div v-else-if="activeTab === 'result'" class="space-y-3">
        <div
          v-if="!current"
          class="py-6 text-center text-(--color-base--subtle)"
        >
          点击右上角「运行样例」自测，或「提交判题」进行正式评测。
        </div>
        <template v-else>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge
                v-if="currentMeta"
                :color="currentMeta.color"
                variant="subtle"
                size="sm"
              >
                {{ currentMeta.label }}
              </UBadge>
              <span class="text-(--color-base--subtle)">
                {{ current.mode === 'run' ? '样例运行（不计成绩）' : '正式提交' }}
              </span>
              <span
                v-if="totalCount"
                class="font-medium text-(--color-base)"
              >
                {{ passedCount }} / {{ totalCount }} 通过
              </span>
              <span
                v-if="current.mode === 'submit' && current.score !== null"
                class="font-medium text-(--color-base)"
              >
                得分 {{ current.score }} / {{ current.maxScore }}
              </span>
              <span
                v-if="maxTimeMs !== null"
                class="text-(--color-base--subtle)"
              >
                峰值 {{ maxTimeMs }} ms
              </span>
            </div>
            <UButton
              v-if="current.sourceCode"
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-corner-up-left"
              @click="emit('loadCode', current.sourceCode)"
            >
              填入编辑器
            </UButton>
          </div>

          <div
            v-if="current.status === 'pending' || current.status === 'running'"
            class="flex items-center gap-2 rounded-[8px] border border-(--border-color-base) bg-(--color-surface-1) px-3 py-3 text-(--color-base--subtle)"
          >
            <span
              class="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-(--color-primary) border-t-transparent"
            />
            <span>
              {{
                current.status === 'pending'
                  ? '任务已入队，正在等待判题节点领取…'
                  : '正在执行测试点，请稍候…'
              }}
            </span>
          </div>

          <template v-else-if="current.results?.length">
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="item in current.results"
                :key="item.index"
                type="button"
                class="flex min-w-[74px] flex-col items-start rounded-[8px] border px-2 py-1 text-left transition-shadow"
                :class="
                  caseTileClass(
                    item.verdict,
                    current.mode === 'run' && selectedCase?.index === item.index,
                  )
                "
                :disabled="current.mode !== 'run'"
                @click="selectedCaseIndex = item.index"
              >
                <span class="font-semibold">
                  #{{ item.index }} {{ item.verdict }}
                </span>
                <span class="text-[11px] opacity-80">{{ item.timeMs }} ms</span>
              </button>
            </div>

            <div
              v-if="current.mode === 'submit'"
              class="rounded-[8px] border border-(--border-color-base) bg-(--color-surface-1) px-3 py-2 text-(--color-base--subtle)"
            >
              正式提交仅展示逐点状态与耗时，不公开隐藏测试点输入、期望或原始数据库报错。如需调试差异，请使用「运行样例」。
            </div>

            <div
              v-else-if="selectedCase"
              class="space-y-2.5 border-t border-(--border-color-base) pt-2.5"
            >
              <div class="font-medium text-(--color-base--emphasized)">
                样例 {{ selectedCase.index }} 详情 · {{ selectedCase.verdict }}
                （{{ selectedCase.timeMs }} ms）
              </div>
              <div
                v-if="selectedCase.message"
                class="rounded-[8px] border border-amber-500/30 bg-amber-500/10 px-3 py-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-(--color-base)"
              >
                {{ selectedCase.message }}
              </div>
              <div
                v-if="isSqlTable(selectedCase.actual)"
                class="grid grid-cols-1 gap-2.5"
                :class="{
                  'xl:grid-cols-2': selectedCase.actual.columns.length <= 4,
                }"
              >
                <OjResultTable
                  :table="selectedCase.actual"
                  :compare-to="
                    selectedExample && isSqlTable(selectedExample.expected)
                      ? selectedExample.expected
                      : undefined
                  "
                  :truncated="selectedCase.truncated"
                  caption="你的结果"
                />
                <OjResultTable
                  v-if="selectedExample && isSqlTable(selectedExample.expected)"
                  :table="selectedExample.expected"
                  caption="期望结果"
                />
              </div>
              <div
                v-else-if="typeof selectedCase.actual === 'string'"
                class="grid grid-cols-1 gap-2.5 xl:grid-cols-2"
              >
                <div>
                  <div class="mb-1 text-(--color-base--subtle)">
                    你的输出
                    <span
                      v-if="selectedCase.truncated"
                      class="ml-1 text-amber-600 dark:text-amber-400"
                    >
                      （已截断）
                    </span>
                  </div>
                  <pre
                    class="max-h-40 overflow-auto rounded-[6px] border border-(--border-color-base) bg-(--color-surface-1) p-2 font-mono text-[11px] whitespace-pre-wrap text-(--color-base)"
                  >{{ selectedCase.actual }}</pre>
                </div>
                <div v-if="typeof selectedExample?.expected === 'string'">
                  <div class="mb-1 text-(--color-base--subtle)">期望输出</div>
                  <pre
                    class="max-h-40 overflow-auto rounded-[6px] border border-(--border-color-base) bg-(--color-surface-1) p-2 font-mono text-[11px] whitespace-pre-wrap text-(--color-base)"
                  >{{ selectedExample.expected }}</pre>
                </div>
              </div>
            </div>
          </template>

          <div
            v-else-if="current.verdict === 'SE' || current.status === 'failed'"
            class="rounded-[8px] border border-(--border-color-base) bg-(--color-surface-1) px-3 py-2 text-(--color-base--subtle)"
          >
            判题节点发生异常（SE），本次不计入错题，请稍后重试。
          </div>
        </template>
      </div>

      <!-- 提交历史 -->
      <div v-else class="space-y-1.5">
        <div
          v-if="historyLoading && !history.length"
          class="py-6 text-center text-(--color-base--subtle)"
        >
          正在加载提交历史…
        </div>
        <div
          v-else-if="!history.length"
          class="py-6 text-center text-(--color-base--subtle)"
        >
          本题暂无提交记录
        </div>
        <div
          v-for="item in history"
          :key="item.submissionId"
          class="flex w-full items-center justify-between gap-2 rounded-[8px] border border-(--border-color-base) px-2.5 py-2 transition-colors hover:bg-(--color-surface-1)"
          :class="{
            'border-(--color-primary)/50 bg-(--background-color-primary--hover)':
              current?.submissionId === item.submissionId,
          }"
        >
          <button
            type="button"
            class="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-left"
            @click="
              emit('inspect', item.submissionId);
              emit('update:activeTab', 'result');
            "
          >
            <UBadge
              :color="verdictMeta(item.status, item.verdict).color"
              variant="subtle"
              size="xs"
            >
              {{ verdictMeta(item.status, item.verdict).short }}
            </UBadge>
            <span class="text-(--color-base)">
              {{ item.mode === 'run' ? '运行' : '提交' }}
            </span>
            <span
              v-if="item.mode === 'submit' && item.score !== null"
              class="text-(--color-base--subtle)"
            >
              {{ item.score }}/{{ item.maxScore }} 分
            </span>
          </button>
          <div class="flex shrink-0 items-center gap-1.5">
            <span class="text-[11px] text-(--color-base--subtle)">
              {{ formatTime(item.createdAt) }}
            </span>
            <UButton
              v-if="item.status !== 'pending' && item.status !== 'running'"
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-trash-2"
              aria-label="删除该条提交"
              @click.stop="emit('remove', item.submissionId)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
