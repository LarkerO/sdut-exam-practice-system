<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import type {
  Language,
  OjStatus,
  PublicProblem,
  SubmissionDetail,
} from '@sdut/oj-contracts'
import QuestionContent from '../QuestionContent.vue'
import OjConsole from './OjConsole.vue'
import { orderLabel, parseSqlSchema } from './oj-meta'
import {
  extractOjError,
  fetchOjProblem,
  fetchOjStatus,
  isCanceledError,
} from '@/services/oj'
import {
  getOjDraft,
  saveOjDraft,
  setOjPendingSubmission,
  type OjDraftScope,
} from '@/services/oj-drafts'
import { useOjSubmission } from '@/services/use-oj-submission'
import { useAuthStore } from '@/stores/auth'
import { studyScope } from '@/idb/idb'
import { debounce } from '@/utils/debounce'

const OjCodeEditor = defineAsyncComponent(() => import('./OjCodeEditor.vue'))

export interface OjQuestionItem {
  unique_code: string
  pid: string
  content: string
  type: number
  category?: string
  subject: number
}

const props = defineProps<{
  question: OjQuestionItem
  typeLabel?: string
  sessionId: string
  examMode?: boolean
  examSubmitted?: boolean
  examBestPassed?: boolean
  examAttempts?: number
  initialCode?: string
}>()

const emit = defineEmits<{
  graded: [submission: SubmissionDetail]
  'code-change': [code: string]
}>()

const authStore = useAuthStore()
const isAuthenticated = computed(
  () => Boolean(authStore.token) && studyScope() !== 'guest',
)
const language = computed<Language>(() =>
  props.question.type === 10 ? 'python' : 'mysql',
)

const ojStatus = ref<OjStatus | null>(null)
const problem = ref<PublicProblem | null>(null)
const loadingProblem = ref(true)
const problemError = ref('')
const code = ref('')
const online = ref(typeof navigator === 'undefined' ? true : navigator.onLine)
const mobilePane = ref<'prompt' | 'editor' | 'console'>('prompt')
const consoleTab = ref<'examples' | 'result' | 'history'>('examples')

let loadEpoch = 0
let loadController: AbortController | null = null

const currentScope = computed<OjDraftScope | null>(() => {
  if (!problem.value) return null
  return {
    owner: studyScope(),
    subject: props.question.subject,
    questionCode: props.question.unique_code,
    revision: problem.value.revision,
    sessionId: props.sessionId,
  }
})

const persistDraft = debounce((scope: OjDraftScope, nextCode: string) => {
  void saveOjDraft(scope, nextCode).catch(() => {})
}, 350)

const submission = useOjSubmission({
  onPendingChange: (submissionId) => {
    if (currentScope.value) {
      void setOjPendingSubmission(currentScope.value, submissionId).catch(
        () => {},
      )
    }
  },
  onGraded: (detail) => {
    emit('graded', detail)
  },
})

const sqlSchema = computed(() => {
  const cfg = problem.value?.config
  if (!cfg || cfg.language !== 'mysql') return undefined
  return parseSqlSchema(cfg.schema, cfg.table)
})

const langStatus = computed(() => ojStatus.value?.languages[language.value])

const isReadOnly = computed(() => Boolean(props.examMode && props.examSubmitted))

const canExecute = computed(
  () =>
    !isReadOnly.value &&
    isAuthenticated.value &&
    online.value &&
    Boolean(problem.value) &&
    !submission.busy.value &&
    code.value.trim().length > 0 &&
    (langStatus.value ? langStatus.value.enabled : true),
)

const statusNotice = computed(() => {
  if (props.examMode && props.examSubmitted) {
    return props.examBestPassed
      ? '模拟考试已交卷，本题已冻结且按最高成绩计入满分。'
      : '模拟考试已交卷，本题代码已冻结（仅计全对满分，按最高成绩计入）。'
  }
  if (!isAuthenticated.value) {
    return '当前为访客模式，可查看题面并保存本地草稿；运行与提交请先登录。'
  }
  if (!online.value) {
    return '当前处于离线状态，代码会保存在本地草稿，联网后可手动运行或提交。'
  }
  if (ojStatus.value && !ojStatus.value.enabled) {
    return '在线判题服务暂未启用。'
  }
  if (langStatus.value && !langStatus.value.enabled) {
    return language.value === 'python'
      ? 'Python 判题暂未开放（当前仅开放 MySQL）。'
      : 'MySQL 判题暂未开放。'
  }
  if (langStatus.value && !langStatus.value.online) {
    return '当前暂无在线判题节点，提交将排队等待，请稍后再试或先保存草稿。'
  }
  return ''
})

function handleCodeChange(next: string) {
  code.value = next
  emit('code-change', next)
  if (currentScope.value) {
    persistDraft(currentScope.value, next)
  }
}

async function runCode(mode: 'run' | 'submit') {
  if (!canExecute.value || !problem.value) return
  if (currentScope.value) {
    void saveOjDraft(currentScope.value, code.value).catch(() => {})
  }
  consoleTab.value = 'result'
  mobilePane.value = 'console'
  await submission.execute(
    props.question.unique_code,
    mode,
    code.value,
    props.examMode ? props.sessionId : undefined,
  )
}

function handleLoadCode(source: string) {
  handleCodeChange(source)
  mobilePane.value = 'editor'
}

async function loadProblem() {
  const token = ++loadEpoch
  loadController?.abort()
  loadController = new AbortController()
  const signal = loadController.signal

  submission.reset()
  problem.value = null
  problemError.value = ''
  code.value = ''
  loadingProblem.value = true
  consoleTab.value = 'examples'
  mobilePane.value = 'prompt'

  const questionCode = props.question.unique_code
  const fallbackScope: OjDraftScope = {
    owner: studyScope(),
    subject: props.question.subject,
    questionCode,
    revision: 0,
    sessionId: props.sessionId,
  }

  if (!isAuthenticated.value) {
    const draft = await getOjDraft(fallbackScope)
    if (token !== loadEpoch) return
    code.value = draft?.code || props.initialCode || ''
    loadingProblem.value = false
    return
  }

  try {
    const [statusResult, problemResult] = await Promise.allSettled([
      fetchOjStatus(signal),
      fetchOjProblem(questionCode, signal),
    ])
    if (token !== loadEpoch) return
    if (statusResult.status === 'fulfilled') {
      ojStatus.value = statusResult.value
    }
    if (problemResult.status === 'rejected') {
      if (isCanceledError(problemResult.reason)) return
      problemError.value = extractOjError(problemResult.reason, '加载题目配置失败')
      const draft = await getOjDraft(fallbackScope)
      if (token === loadEpoch) code.value = draft?.code || props.initialCode || ''
      return
    }
    const loaded = problemResult.value
    problem.value = loaded
    const scope: OjDraftScope = {
      owner: studyScope(),
      subject: props.question.subject,
      questionCode,
      revision: loaded.revision,
      sessionId: props.sessionId,
    }
    const draft = await getOjDraft(scope)
    if (token !== loadEpoch) return
    code.value = props.examSubmitted
      ? (props.initialCode || draft?.code || '')
      : (draft?.code || props.initialCode || '')
    if (draft?.pendingSubmissionId) {
      consoleTab.value = 'result'
      void submission.resume(draft.pendingSubmissionId, questionCode)
    }
  } finally {
    if (token === loadEpoch) loadingProblem.value = false
  }
}

watch(
  [() => props.question.unique_code, () => props.sessionId, isAuthenticated],
  () => {
    void loadProblem()
  },
  { immediate: true },
)

function updateOnline() {
  online.value = navigator.onLine
}

onMounted(() => {
  window.addEventListener('online', updateOnline)
  window.addEventListener('offline', updateOnline)
})

onBeforeUnmount(() => {
  loadEpoch += 1
  loadController?.abort()
  window.removeEventListener('online', updateOnline)
  window.removeEventListener('offline', updateOnline)
  if (currentScope.value && code.value) {
    void saveOjDraft(currentScope.value, code.value).catch(() => {})
  }
})
</script>

<template>
  <div class="flex h-full min-h-0 flex-col bg-(--color-surface-0)">
    <!-- 移动端三标签切换 -->
    <div
      class="flex items-center gap-1 border-b border-(--border-color-base) bg-(--color-surface-1) px-3 py-1.5 lg:hidden"
      role="tablist"
    >
      <button
        v-for="pane in [
          { id: 'prompt', label: '题目' },
          { id: 'editor', label: '代码' },
          { id: 'console', label: '结果' },
        ] as const"
        :key="pane.id"
        type="button"
        role="tab"
        :aria-selected="mobilePane === pane.id"
        class="flex-1 rounded-md py-1 text-xs font-medium transition-colors"
        :class="
          mobilePane === pane.id
            ? 'bg-(--color-surface-0) text-(--color-base--emphasized) shadow-xs'
            : 'text-(--color-base--subtle)'
        "
        @click="mobilePane = pane.id"
      >
        {{ pane.label }}
      </button>
    </div>

    <div
      v-if="examMode && !examSubmitted"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-(--border-color-base) bg-(--background-color-primary--hover) px-4 py-1.5 text-xs text-(--color-base)"
    >
      <span>
        模拟考试模式：允许反复运行与提交，仅计全对满分（按最高成绩计入），交卷时自动提交未通过题目的当前代码。
      </span>
      <div class="flex items-center gap-2">
        <span v-if="examAttempts" class="text-(--color-base--subtle)">
          已提交 {{ examAttempts }} 次
        </span>
        <UBadge v-if="examBestPassed" color="success" variant="subtle" size="xs">
          已拿满分
        </UBadge>
      </div>
    </div>

    <div
      v-if="statusNotice"
      class="border-b border-(--border-color-base) bg-amber-500/10 px-4 py-1.5 text-xs text-amber-800 dark:text-amber-300"
    >
      {{ statusNotice }}
    </div>

    <!-- 主体双栏 -->
    <div class="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
      <!-- 左侧题面 -->
      <section
        class="min-h-0 overflow-y-auto border-(--border-color-base) px-4 py-4 lg:col-span-5 lg:block lg:border-r lg:px-5"
        :class="mobilePane === 'prompt' ? 'block' : 'hidden'"
      >
        <div class="mb-2 flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center rounded-full bg-(--color-primary) px-2.5 py-0.5 text-xs font-medium text-(--color-surface-0)"
          >
            {{
              typeLabel ||
              (language === 'mysql' ? 'MySQL 数据库题' : 'Python 编程题')
            }}
          </span>
          <UBadge
            v-if="problem?.config.language === 'mysql'"
            color="neutral"
            variant="subtle"
            size="sm"
          >
            {{ problem.config.kind === 'query' ? '查询' : '增删改' }}
          </UBadge>
          <span
            v-if="problem"
            class="text-xs text-(--color-base--subtle)"
          >
            满分 {{ problem.maxScore }} · 限时 {{ problem.config.timeMs }} ms
          </span>
        </div>

        <p
          v-if="question.category"
          class="mb-2 text-xs text-(--color-base--subtle)"
        >
          {{ question.category }}
        </p>

        <QuestionContent class="question-content" :html="question.content" />

        <div
          v-if="problem?.config.language === 'mysql'"
          class="mt-4 space-y-3 border-t border-(--border-color-base) pt-3 text-xs"
        >
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-(--color-base--subtle)">
            <span>
              目标表：
              <code class="font-mono text-(--color-base--emphasized)">
                {{ problem.config.table }}
              </code>
            </span>
            <span>比较规则：{{ orderLabel(problem.config.order) }}</span>
          </div>

          <details open class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1)/50 p-2.5">
            <summary
              class="cursor-pointer select-none font-medium text-(--color-base--emphasized)"
            >
              表结构定义 (Schema)
            </summary>
            <pre
              class="mt-2 max-h-64 overflow-auto rounded-[6px] border border-(--border-color-base) bg-(--color-surface-0) p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-(--color-base)"
            >{{ problem.config.schema }}</pre>
          </details>

          <p class="text-[11px] leading-relaxed text-(--color-base--subtle)">
            提示：单次仅允许提交一条基础单表 SQL 语句，不支持注释与
            WITH/OUTFILE 等受限关键字；列名、列序、NULL 与空串均严格区分。
          </p>
        </div>

        <div
          v-else-if="problem?.config.language === 'python'"
          class="mt-4 space-y-1.5 border-t border-(--border-color-base) pt-3 text-xs text-(--color-base--subtle)"
        >
          <div>
            运行模式：标准输入输出（<code class="font-mono text-(--color-base)">stdin / stdout</code>）· 内存上限 {{ problem.config.memoryMb }} MiB
          </div>
          <p class="text-[11px] leading-relaxed">
            提示：统一换行符，允许单个末尾换行差异，严格保留空格与标点。请在隔离环境中运行，禁止网络访问。
          </p>
        </div>

        <div
          v-else-if="loadingProblem"
          class="mt-4 text-xs text-(--color-base--subtle)"
        >
          正在加载判题配置与公开样例…
        </div>
        <div
          v-else-if="problemError"
          class="mt-4 rounded-[8px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-(--failed-color)"
        >
          {{ problemError }}
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            class="ml-1"
            @click="loadProblem"
          >
            重试
          </UButton>
        </div>
      </section>

      <!-- 右侧编辑器 + 控制台 -->
      <section
        class="min-h-0 flex-col lg:col-span-7 lg:flex"
        :class="mobilePane === 'prompt' ? 'hidden' : 'flex'"
      >
        <!-- 操作栏 -->
        <div
          class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-(--border-color-base) bg-(--color-surface-1) px-3 py-2"
        >
          <div class="flex items-center gap-2 text-xs text-(--color-base--subtle)">
            <span class="font-medium text-(--color-base)">
              {{ language === 'mysql' ? 'MySQL 8.4' : 'Python 3' }}
            </span>
            <span
              v-if="langStatus?.enabled"
              class="inline-flex items-center gap-1"
              :title="
                langStatus.online
                  ? `在线判题节点：${langStatus.workers}`
                  : '暂无在线判题节点'
              "
            >
              <span
                class="h-2 w-2 rounded-full"
                :class="
                  langStatus.online ? 'bg-(--success-color)' : 'bg-amber-500'
                "
              />
              {{ langStatus.online ? '节点在线' : '节点离线' }}
            </span>
          </div>

          <div class="flex items-center gap-2">
            <UButton
              size="sm"
              color="neutral"
              variant="outline"
              icon="i-lucide-play"
              :loading="
                submission.busy.value && submission.current.value?.mode !== 'submit'
              "
              :disabled="!canExecute"
              @click="runCode('run')"
            >
              运行样例
            </UButton>
            <UButton
              size="sm"
              color="primary"
              variant="solid"
              icon="i-lucide-send"
              :loading="
                submission.busy.value && submission.current.value?.mode === 'submit'
              "
              :disabled="!canExecute"
              @click="runCode('submit')"
            >
              提交判题
            </UButton>
          </div>
        </div>

        <!-- 编辑器 -->
        <div
          class="min-h-0 flex-1 flex-col lg:flex lg:basis-[55%]"
          :class="mobilePane === 'editor' ? 'flex' : 'hidden'"
        >
          <OjCodeEditor
            :model-value="code"
            :language="language"
            :sql-schema="sqlSchema"
            :readonly="isReadOnly"
            @update:model-value="handleCodeChange"
            @run="runCode('run')"
            @submit="runCode('submit')"
          />
        </div>

        <!-- 控制台 -->
        <OjConsole
          class="min-h-0 flex-1 lg:flex lg:basis-[45%]"
          :class="mobilePane === 'console' ? 'flex' : 'hidden'"
          :problem="problem"
          :current="submission.current.value"
          :history="submission.history.value"
          :history-loading="submission.historyLoading.value"
          :error="submission.error.value"
          :active-tab="consoleTab"
          @update:active-tab="consoleTab = $event"
          @inspect="submission.inspect"
          @remove="submission.remove"
          @load-code="handleLoadCode"
          @refresh-history="
            isAuthenticated && submission.loadHistory(question.unique_code)
          "
        />
      </section>
    </div>
  </div>
</template>
