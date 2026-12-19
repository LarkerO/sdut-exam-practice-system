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
import QuestionExplanation from '../QuestionExplanation.vue'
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
  answer: string[]
  explanation?: string
  method?: string
  pitfall?: string
  solution_code?: string
  subject: number
}

const props = withDefaults(
  defineProps<{
    question: OjQuestionItem
    typeLabel?: string
    sessionId: string
    hasNext: boolean
    examMode?: boolean
    examSubmitted?: boolean
    examBestPassed?: boolean
    examAttempts?: number
    initialCode?: string
    showPrompt?: boolean
    showEditor?: boolean
    showConsole?: boolean
  }>(),
  {
    showPrompt: true,
    showEditor: true,
    showConsole: true,
  },
)

const emit = defineEmits<{
  next: []
  graded: [submission: SubmissionDetail]
  'code-change': [code: string]
  'update:showPrompt': [value: boolean]
  'update:showEditor': [value: boolean]
  'update:showConsole': [value: boolean]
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

const LAYOUT_KEY = 'oj_layout_v1'
function readLayout(): { leftPct: number; editorPct: number } {
  try {
    const raw = JSON.parse(localStorage.getItem(LAYOUT_KEY) || '{}')
    const leftPct = Number(raw.leftPct)
    const editorPct = Number(raw.editorPct)
    return {
      leftPct: leftPct >= 20 && leftPct <= 80 ? leftPct : 42,
      editorPct: editorPct >= 20 && editorPct <= 85 ? editorPct : 55,
    }
  } catch {
    return { leftPct: 42, editorPct: 55 }
  }
}
function saveLayout(leftPct: number, editorPct: number) {
  try {
    localStorage.setItem(
      LAYOUT_KEY,
      JSON.stringify({
        leftPct: Math.round(leftPct * 10) / 10,
        editorPct: Math.round(editorPct * 10) / 10,
      }),
    )
  } catch {
    /* Ignore storage errors. */
  }
}

const initialLayout = readLayout()
const leftPct = ref(initialLayout.leftPct)
const editorPct = ref(initialLayout.editorPct)
const draggingAxis = ref<'x' | 'y' | null>(null)
const splitContainer = ref<HTMLElement | null>(null)
const rightSplitContainer = ref<HTMLElement | null>(null)

function startResizeX(event: PointerEvent) {
  const el = splitContainer.value
  if (!el) return
  event.preventDefault()
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0) return
  draggingAxis.value = 'x'
  const onMove = (e: PointerEvent) => {
    const pct = ((e.clientX - rect.left) / rect.width) * 100
    leftPct.value = Math.min(80, Math.max(20, pct))
  }
  const onUp = () => {
    draggingAxis.value = null
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    saveLayout(leftPct.value, editorPct.value)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function startResizeY(event: PointerEvent) {
  const el = rightSplitContainer.value
  if (!el) return
  event.preventDefault()
  const rect = el.getBoundingClientRect()
  if (rect.height <= 0) return
  draggingAxis.value = 'y'
  const onMove = (e: PointerEvent) => {
    const pct = ((e.clientY - rect.top) / rect.height) * 100
    editorPct.value = Math.min(85, Math.max(20, pct))
  }
  const onUp = () => {
    draggingAxis.value = null
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    saveLayout(leftPct.value, editorPct.value)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function resetResizeX() {
  leftPct.value = 42
  saveLayout(leftPct.value, editorPct.value)
}

function resetResizeY() {
  editorPct.value = 55
  saveLayout(leftPct.value, editorPct.value)
}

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

const acceptedCode = ref<string>()
const submission = useOjSubmission({
  onPendingChange: (submissionId) => {
    if (currentScope.value) {
      void setOjPendingSubmission(currentScope.value, submissionId).catch(
        () => {},
      )
    }
  },
  onGraded: (detail) => {
    acceptedCode.value = detail.verdict === 'AC' ? detail.sourceCode : undefined
    emit('graded', detail)
  },
})

defineExpose({
  shareSnapshot() {
    return {
      code: code.value,
      result: submission.current.value,
      error: submission.error.value,
    }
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
    !ojStatus.value?.paused &&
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
  if (ojStatus.value?.paused) {
    return '在线判题已临时暂停接收新提交，请稍后再试（代码草稿会继续保存在本地）。'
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
  if (!props.showConsole) emit('update:showConsole', true)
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

function restoredCode(draft?: string) {
  // A resumed mock may have a newer answer from another device.
  if (props.examMode && props.initialCode !== undefined) return props.initialCode
  return draft || props.initialCode || ''
}

async function loadProblem() {
  const token = ++loadEpoch
  loadController?.abort()
  loadController = new AbortController()
  const signal = loadController.signal

  submission.reset()
  acceptedCode.value = undefined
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
    code.value = restoredCode(draft?.code)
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
      if (token === loadEpoch) code.value = restoredCode(draft?.code)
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
    code.value = restoredCode(draft?.code)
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
          { id: 'prompt', label: '题目', icon: 'i-lucide-file-text' },
          { id: 'editor', label: '代码', icon: 'i-lucide-code' },
          { id: 'console', label: '结果', icon: 'i-lucide-terminal' },
        ] as const"
        :key="pane.id"
        type="button"
        role="tab"
        :aria-selected="mobilePane === pane.id"
        class="inline-flex flex-1 items-center justify-center gap-1 rounded-md py-1 text-xs font-medium transition-colors"
        :class="
          mobilePane === pane.id
            ? 'bg-(--color-surface-0) text-(--color-primary) shadow-xs'
            : 'text-(--color-base--subtle)'
        "
        @click="mobilePane = pane.id"
      >
        <UIcon :name="pane.icon" class="h-3.5 w-3.5" />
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
    <div
      ref="splitContainer"
      class="oj-split flex min-h-0 flex-1 flex-col"
      :class="{ 'select-none': draggingAxis !== null }"
      :style="{
        '--prompt-size': !showPrompt ? '0%' : showEditor ? leftPct + '%' : '100%',
        '--editor-size': showConsole ? editorPct + '%' : '100%',
        '--column-handle': showPrompt && showEditor ? '6px' : '0px',
        '--row-handle': showConsole ? '6px' : '0px',
      }"
    >
      <!-- 左侧题面 -->
      <section
        class="oj-pane min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4 lg:block lg:px-5"
        :class="{ hidden: mobilePane !== 'prompt', 'oj-closed': !showPrompt }"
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

        <QuestionContent class="question-content oj-prompt-content" :html="question.content" />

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
        <details
          v-if="(!examMode || examSubmitted) && (question.explanation || question.solution_code)"
          :key="question.unique_code"
          class="mt-4 border-t border-(--border-color-base) pt-3"
        >
          <summary class="cursor-pointer text-sm font-medium text-(--color-primary)">
            题目解析与参考代码
          </summary>
          <QuestionExplanation :question="question" />
        </details>
      </section>

      <!-- 垂直拖动分割线 -->
      <div
        :class="{ invisible: !showPrompt || !showEditor }"
        class="group relative hidden overflow-hidden cursor-col-resize items-center justify-center bg-transparent lg:flex"
        role="separator"
        aria-orientation="vertical"
        title="拖动调整左右比例（双击重置）"
        @pointerdown="startResizeX"
        @dblclick="resetResizeX"
      >
        <span
          class="h-full w-px transition-colors"
          :class="
            draggingAxis === 'x'
              ? 'w-0.5 bg-(--color-primary)'
              : 'bg-(--border-color-base) group-hover:w-0.5 group-hover:bg-(--color-primary)/70'
          "
        />
      </div>

      <!-- 右侧编辑器 + 控制台 -->
      <section
        class="oj-pane min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex"
        :class="[mobilePane === 'prompt' ? 'hidden' : 'flex', { 'oj-closed': !showEditor }]"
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
              :variant="showConsole ? 'soft' : 'ghost'"
              :icon="
                showConsole
                  ? 'i-lucide-panel-bottom-close'
                  : 'i-lucide-panel-bottom-open'
              "
              class="hidden lg:inline-flex"
              :aria-label="showConsole ? '收起排查区' : '展开排查区'"
              :title="showConsole ? '收起排查区' : '展开排查区'"
              @click="emit('update:showConsole', !showConsole)"
            />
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
              v-if="hasNext && acceptedCode === code && !submission.busy.value"
              size="sm"
              icon="i-lucide-fast-forward"
              @click="emit('next')"
            >
              下一题
            </UButton>
            <UButton
              v-else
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

        <!-- 编辑器与控制台可调分栏 -->
        <div ref="rightSplitContainer" class="oj-rows flex min-h-0 flex-1 flex-col">
          <div
            class="min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex"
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

          <!-- 水平拖动分割线 -->
          <div
            :class="{ invisible: !showConsole }"
            class="group relative hidden overflow-hidden cursor-row-resize items-center justify-center bg-transparent lg:flex"
            role="separator"
            aria-orientation="horizontal"
            title="拖动调整代码区与排查区高度（双击重置）"
            @pointerdown="startResizeY"
            @dblclick="resetResizeY"
          >
            <span
              class="h-px w-full transition-colors"
              :class="
                draggingAxis === 'y'
                  ? 'h-0.5 bg-(--color-primary)'
                  : 'bg-(--border-color-base) group-hover:h-0.5 group-hover:bg-(--color-primary)/70'
              "
            />
          </div>

          <!-- 控制台 -->
          <OjConsole
            class="oj-pane min-h-0 min-w-0 flex-1 overflow-hidden lg:flex"
            :class="[mobilePane === 'console' ? 'flex' : 'hidden', { 'oj-closed': !showConsole }]"
            :problem="problem"
            :current="submission.current.value"
            :history="submission.history.value"
            :history-loading="submission.historyLoading.value"
            :error="submission.error.value"
            :active-tab="consoleTab"
            :collapsible="true"
            @update:active-tab="consoleTab = $event"
            @inspect="submission.inspect"
            @remove="submission.remove"
            @load-code="handleLoadCode"
            @collapse="emit('update:showConsole', false)"
            @refresh-history="
              isAuthenticated && submission.loadHistory(question.unique_code)
            "
          />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Keep the editor mounted so toggling panes preserves selection and undo. */
@media (min-width: 64rem) {
  .oj-split {
    display: grid;
    grid-template-columns: var(--prompt-size) var(--column-handle) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    overflow: hidden;
  }
  .oj-rows {
    display: grid;
    grid-template-rows: var(--editor-size) var(--row-handle) minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
  }
  .oj-closed {
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
    overflow: hidden;
  }
  @media (prefers-reduced-motion: no-preference) {
    .oj-split:not(.select-none) {
      transition: grid-template-columns 240ms ease-out;
    }
    .oj-split:not(.select-none) .oj-rows {
      transition: grid-template-rows 240ms ease-out;
    }
    .oj-pane {
      transition: opacity 160ms ease-out, visibility 160ms;
    }
  }
}

.oj-prompt-content :deep(table) {
  display: block;
  width: max-content;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  margin: 0.5rem 0 0.75rem;
  font-size: 0.85em;
}

.oj-prompt-content :deep(th),
.oj-prompt-content :deep(td) {
  white-space: nowrap;
  padding: 5px 10px;
  border: 1px solid var(--border-color-base--darker);
  text-align: left;
}

.oj-prompt-content :deep(th) {
  background: var(--color-surface-1);
  font-weight: 600;
  color: var(--color-base--emphasized);
}
</style>
