<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { getCatalog, type CatalogQuestion } from '@/services/learning'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import {
  preparingReload,
  databaseReloadRequired,
} from '@/services/local-writes'
import { studyFontSize } from '@/services/appearance'
import { createEventId } from '@/utils/uuid'
import { memoryWriteVersion } from '@/services/record-maintenance'
import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'
import {
  getMemorySnapshot,
  getMemoryQuestion,
  saveMemoryAttempt,
  prepareMemoryQueue,
  memoryEligible,
  type MemoryQuestion,
  type MemoryAttempt,
  type MemoryState,
} from '@/services/memory'
import FontSizeControl from './FontSizeControl.vue'
import QuestionExplanation from './QuestionExplanation.vue'

const props = defineProps<{ course: number; subject: number; type: number }>()
const emit = defineEmits<{ back: [] }>()
const owner = studyScope()
const user = useUserStore()
const questions = useQuestionStore()
const catalog = shallowRef<CatalogQuestion[]>([])
const states = shallowRef<MemoryState[]>([])
const events = shallowRef<MemoryAttempt[]>([])
const now = ref(Date.now())
const current = shallowRef<MemoryQuestion | null>(null)
const options = ref<MemoryQuestion['options']>([])
const choice = ref<string[]>([])
const phase = ref<'answering' | 'wrong' | 'correct'>('answering')
const busy = ref(false)
const error = ref('')
const completed = ref(0)
let disposed = false
let eventId = createEventId()
let correctionId = createEventId()
let failedAttempt: MemoryAttempt | undefined
let expectedState: MemoryState | undefined
let expectedRevision = memoryWriteVersion(owner)
const invalid = computed(() => {
  void studyRecordVersion.value
  return (
    owner !== studyScope() ||
    preparingReload.value ||
    databaseReloadRequired.value
  )
})
const range = computed(() =>
  catalog.value.filter(
    (q) =>
      memoryEligible(q) &&
      q.course === props.course &&
      q.subject === props.subject &&
      (props.type === -1 || q.type === props.type),
  ),
)
const schedule = computed(() =>
  prepareMemoryQueue(range.value, states.value, events.value),
)
const queue = computed(() => schedule.value(now.value))
const nextReview = computed(() => {
  const due = queue.value.nextDue
  if (!due) return ''
  const seconds = Math.max(0, Math.ceil((due - now.value) / 1000))
  return seconds < 60
    ? `${seconds} 秒后`
    : new Date(due).toLocaleString('zh-CN')
})
const currentState = computed(() =>
  states.value.find((state) => state.pid === current.value?.pid),
)
const answerLabels = computed(() =>
  options.value
    .flatMap((option, index) =>
      current.value?.answer.includes(String(option.id)) ? [label(index)] : [],
    )
    .join('、'),
)
function label(index: number) {
  return current.value?.type === 2
    ? options.value[index]?.txt.replace(/<[^>]*>/g, '')
    : String.fromCharCode(65 + index)
}
let refreshVersion = 0
async function refresh() {
  const version = ++refreshVersion
  const snapshot = await getMemorySnapshot(owner)
  if (disposed || owner !== studyScope() || version !== refreshVersion) return
  events.value = snapshot.events
  states.value = snapshot.states
}
function unresolved() {
  const allowed = new Set(range.value.map((q) => q.pid))
  const corrected = new Set(
    events.value
      .filter((e) => e.kind === 'correction')
      .map((e) => e.correction_of),
  )
  const latest = new Map<string, MemoryAttempt>()
  for (const event of [...events.value].sort(
    (a, b) =>
      a.answered_at - b.answered_at || a.event_id.localeCompare(b.event_id),
  ))
    if (event.kind === 'attempt') latest.set(event.pid, event)
  return [...latest.values()]
    .filter(
      (e) => allowed.has(e.pid) && !e.correct && !corrected.has(e.event_id),
    )
    .sort((a, b) => a.answered_at - b.answered_at)[0]
}
async function next() {
  if (busy.value || invalid.value) return
  busy.value = true
  error.value = ''
  current.value = null
  try {
    if (!catalog.value.length) catalog.value = await getCatalog()
    await refresh()
    if (disposed || invalid.value) return
    now.value = Date.now()
    const unfinished = unresolved()
    const nextPid = unfinished?.pid || queue.value.next?.pid
    if (!nextPid) return
    const question = await getMemoryQuestion(nextPid)
    if (disposed || invalid.value) return
    if (
      !range.value.some((q) => q.pid === question.pid) ||
      question.course !== props.course ||
      question.subject !== props.subject
    )
      throw new Error('题目范围已变化，请返回重新选择科目')
    current.value = question
    options.value = [...question.options]
    if (question.type !== 2) {
      for (let i = options.value.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[options.value[i], options.value[j]] = [
          options.value[j],
          options.value[i],
        ]
      }
    }
    expectedState = states.value.find((s) => s.pid === question.pid)
    expectedRevision = memoryWriteVersion(owner)
    eventId = createEventId()
    correctionId = createEventId()
    failedAttempt = unfinished
    choice.value = []
    phase.value = unfinished ? 'wrong' : 'answering'
  } catch (cause) {
    error.value =
      cause instanceof Error ? cause.message : '题目加载失败，请重试'
  } finally {
    busy.value = false
  }
}
function choose(id: number) {
  if (busy.value || invalid.value || phase.value === 'correct') return
  const value = String(id)
  choice.value =
    current.value?.type === 1
      ? choice.value.includes(value)
        ? choice.value.filter((item) => item !== value)
        : [...choice.value, value]
      : [value]
}
const normalized = (values: string[]) =>
  JSON.stringify([...new Set(values)].sort())
async function submit(unknown = false) {
  const question = current.value
  if (!question || busy.value || invalid.value || phase.value === 'correct')
    return
  const answer = unknown ? [] : [...choice.value]
  if (!unknown && !answer.length) return
  const correct = normalized(answer) === normalized(question.answer)
  const correction = phase.value === 'wrong'
  if (correction && !correct) {
    error.value = '请根据提示选出完整的正确答案，再确认纠正。'
    return
  }
  const event: MemoryAttempt = {
    event_id: correction ? correctionId : eventId,
    pid: question.pid,
    course: question.course,
    subject: question.subject,
    type: question.type,
    answer,
    correct,
    answered_at: Math.max(
      Date.now(),
      (failedAttempt?.answered_at || 0) + 1,
      (expectedState?.answered_at || 0) + 1,
    ),
    kind: correction ? 'correction' : 'attempt',
    ...(correction ? { correction_of: failedAttempt?.event_id } : {}),
  }
  busy.value = true
  error.value = ''
  let advance = false
  try {
    const saved = await saveMemoryAttempt(
      event,
      owner,
      expectedState,
      expectedRevision,
    )
    if (owner === studyScope()) user.scheduleSync()
    if (disposed || invalid.value) return
    if (correction) advance = true
    else {
      completed.value++
      phase.value = saved.correct ? 'correct' : 'wrong'
      if (!saved.correct) {
        failedAttempt = saved
        choice.value = []
      }
    }
    await refresh()
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '保存失败，请重试'
  } finally {
    busy.value = false
  }
  if (advance) await next()
}
let timer: ReturnType<typeof setInterval>
onMounted(async () => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  await next()
})
watch(studyRecordVersion, () => {
  if (owner !== studyScope()) {
    current.value = null
    emit('back')
    return
  }
  void refresh().catch(() => {
    error.value = '读取记忆记录失败，请重新进入。'
  })
})
onBeforeUnmount(() => {
  disposed = true
  clearInterval(timer)
})
</script>

<template>
  <div class="flex h-full min-h-0 flex-col text-(--color-base)">
    <header
      class="flex shrink-0 flex-wrap items-center gap-3 border-b border-(--border-color-base) p-3 sm:px-6"
    >
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        :disabled="busy"
        @click="emit('back')"
        >选科</UButton
      >
      <h1 class="font-semibold">
        {{ questions.renderQuestionSubject(course, subject) }} · 记忆
      </h1>
      <FontSizeControl class="ml-auto" />
    </header>
    <div class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-7">
      <div class="mx-auto max-w-3xl space-y-5">
        <div
          class="flex flex-wrap gap-x-5 gap-y-2 text-sm text-(--color-base--subtle)"
        >
          <span>新题 {{ queue.fresh }}</span
          ><span>到期复习 {{ queue.due }}</span>
          <span>记忆错题 {{ queue.wrong }}</span
          ><span>本轮作答 {{ completed }}</span>
        </div>
        <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>
        <p v-if="invalid" role="alert">
          应用或账号已更新，请刷新页面后继续。本机记录已保留。
        </p>
        <p v-if="busy && !current" role="status">正在安排题目…</p>
        <article
          v-else-if="current"
          :style="{ fontSize: studyFontSize + 'px' }"
          class="space-y-5"
        >
          <div
            class="flex flex-wrap items-center gap-2 text-sm text-(--color-base--subtle)"
          >
            <UBadge color="neutral" variant="soft">{{
              questions.renderQuestionType(current.type)
            }}</UBadge>
            <span>{{ current.pid }}</span>
            <span>{{ expectedState === undefined ? '新题' : '复习题' }}</span>
          </div>
          <div
            class="leading-8 break-words [&_img]:max-w-full"
            v-html="current.content"
          />
          <div class="space-y-3" role="group" aria-label="答案选项">
            <button
              v-for="(option, index) in options"
              :key="option.id"
              type="button"
              class="flex w-full items-start gap-3 rounded-[10px] border p-4 text-left leading-7 transition-colors disabled:cursor-default"
              :class="
                phase !== 'answering' &&
                current.answer.includes(String(option.id))
                  ? 'border-success bg-success/10'
                  : choice.includes(String(option.id))
                    ? 'border-(--color-primary) bg-(--color-surface-2)'
                    : 'border-(--border-color-base) bg-(--color-surface-1)'
              "
              :aria-pressed="choice.includes(String(option.id))"
              :disabled="busy || invalid || phase === 'correct'"
              @click="choose(option.id)"
            >
              <span class="shrink-0 font-medium">{{ label(index) }}</span>
              <span
                class="min-w-0 break-words [&_img]:max-w-full"
                v-html="option.txt"
              />
            </button>
          </div>
          <div
            v-if="phase !== 'answering'"
            class="space-y-2"
            aria-live="polite"
          >
            <p
              class="font-medium"
              :class="phase === 'correct' ? 'text-success' : 'text-error'"
            >
              {{
                phase === 'correct'
                  ? '独立答对'
                  : '已加入记忆错题，请重新选择正确答案完成纠正'
              }}
            </p>
            <p>正确答案：{{ answerLabels }}</p>
            <p
              v-if="phase === 'wrong'"
              class="text-sm text-(--color-base--subtle)"
            >
              纠正不计为独立答对；后续再次独立答对才会移出记忆错题。
            </p>
            <p
              v-else-if="currentState"
              class="text-sm text-(--color-base--subtle)"
            >
              下次复习：{{
                new Date(currentState.due_at).toLocaleString('zh-CN')
              }}
            </p>
            <QuestionExplanation :question="current" />
          </div>
          <div class="flex flex-wrap gap-3 pb-5">
            <UButton
              v-if="phase === 'correct'"
              :disabled="busy || invalid"
              @click="next"
              >下一题</UButton
            >
            <template v-else>
              <UButton
                :loading="busy"
                :disabled="!choice.length || invalid"
                @click="submit()"
                >{{
                  phase === 'wrong' ? '确认纠正，继续' : '提交答案'
                }}</UButton
              >
              <UButton
                v-if="phase === 'answering'"
                color="neutral"
                variant="outline"
                :disabled="busy || invalid"
                @click="submit(true)"
                >不知道</UButton
              >
            </template>
            <UButton
              v-if="error"
              color="neutral"
              variant="outline"
              :disabled="busy || invalid"
              @click="next"
              >重新取题</UButton
            >
          </div>
        </article>
        <div v-else-if="!busy" class="space-y-4 py-10">
          <h2 class="text-xl font-semibold">
            {{ error ? '暂时无法继续' : '本轮记忆任务已完成' }}
          </h2>
          <p class="text-sm text-(--color-base--subtle)">
            {{
              nextReview
                ? `最近复习时间：${nextReview}。可以先休息一下，再回来继续。`
                : '当前范围没有新题或到期复习题。'
            }}
          </p>
          <UButton
            color="neutral"
            variant="outline"
            :disabled="invalid"
            @click="next"
            >{{ error ? '重试' : '检查复习任务' }}</UButton
          >
        </div>
      </div>
    </div>
  </div>
</template>
