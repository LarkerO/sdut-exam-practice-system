<script setup lang="ts">
import StudySpinner from './StudySpinner.vue'
import QuestionShareButton from './QuestionShareButton.vue'
import QuestionContent from './QuestionContent.vue'
import ReadingLayout from './ReadingLayout.vue'
import {
  computed,
  nextTick,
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
import { createEventId } from '@/utils/uuid'
import { memoryWriteVersion } from '@/services/record-maintenance'
import { useSessionStatistics } from '@/services/session-statistics'
import { useNotifyStore } from '@/stores/notify'
import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'
import {
  getMemorySnapshot,
  getMemoryQuestion,
  MemoryQuestionUnavailableError,
  saveMemoryAttempt,
  prepareMemoryQueue,
  memoryEligible,
  type MemoryQuestion,
  type MemoryAttempt,
  type MemoryState,
} from '@/services/memory'
import { useQuestionKeyboard } from '@/services/question-keyboard'
import {
  isOptionAnswerCorrect,
  renderOptionAnswer,
  shuffleQuestionOptions,
  toggleQuestionChoice,
  type ChoiceOption,
} from '@/services/question-options'
import QuestionAnswerComparison from './QuestionAnswerComparison.vue'
import QuestionOptions from './QuestionOptions.vue'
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
const options = ref<ChoiceOption[]>([])
const choice = ref<string[]>([])
const submittedChoice = ref<string[] | null>(null)
const questionBody = ref<HTMLElement | null>(null)
const phase = ref<'answering' | 'wrong' | 'correct'>('answering')
const busy = ref(false)
const error = ref('')
const completed = ref(0)
const marked = ref(false)
const bookmarkBusy = ref(false)
const notify = useNotifyStore()

async function toggleBookmark() {
  const question = current.value
  if (!question || bookmarkBusy.value || invalid.value) return
  bookmarkBusy.value = true
  try {
    if (marked.value) await user.deleteStar(question.pid)
    else
      await user.addStar(
        question.pid,
        question.course,
        question.subject,
        question.type,
      )
  } catch {
    notify.addMessage('failed', '本机收藏未能保存，请重试')
  } finally {
    bookmarkBusy.value = false
  }
}
let bookmarkVersion = 0
watch([current, studyRecordVersion], async () => {
  const version = ++bookmarkVersion
  const pid = current.value?.pid
  marked.value = false
  try {
    const stars = await user.getFolderContent()
    if (version === bookmarkVersion && owner === studyScope())
      marked.value = stars.some((item) => item.pid === pid)
  } catch {
    if (version === bookmarkVersion)
      notify.addMessage('failed', '读取收藏失败，请重新进入')
  }
})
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
useSessionStatistics(
  owner,
  computed(() => [
    { label: '新题', value: queue.value.fresh },
    { label: '到期复习', value: queue.value.due },
    { label: '记忆错题', value: queue.value.wrong },
    { label: '本轮作答', value: completed.value },
  ]),
)
const answerLabels = computed(() =>
  renderOptionAnswer(
    options.value,
    current.value?.answer || [],
    current.value?.type ?? 0,
  ),
)
const submittedLabels = computed(() =>
  renderOptionAnswer(
    options.value,
    submittedChoice.value || [],
    current.value?.type ?? 0,
  ),
)
const knowledgeLabel = computed(
  () =>
    current.value?.category ||
    catalog.value.find((q) => q.pid === current.value?.pid)?.category ||
    current.value?.knowledge_label,
)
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
      .filter((e) => e.kind === 'correction' || e.kind === 'dismiss')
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
    const skipped = new Set<string>()
    let catalogRefreshed = false
    async function refreshCatalogOnce() {
      if (catalogRefreshed || !navigator.onLine) return false
      catalogRefreshed = true
      const items = await getCatalog({ refresh: true })
      if (disposed || invalid.value) return false
      catalog.value = items.filter((item) => !skipped.has(item.pid))
      return true
    }
    while (!disposed && !invalid.value) {
      now.value = Date.now()
      const unfinished = unresolved()
      const nextPid = unfinished?.pid || queue.value.next?.pid
      if (!nextPid) {
        if (await refreshCatalogOnce()) continue
        return
      }
      let question: MemoryQuestion
      try {
        question = await getMemoryQuestion(nextPid)
      } catch (cause) {
        if (!(cause instanceof MemoryQuestionUnavailableError)) throw cause
        skipped.add(nextPid)
        catalog.value = catalog.value.filter((item) => item.pid !== nextPid)
        await refreshCatalogOnce()
        continue
      }
      if (disposed || invalid.value) return
      if (
        question.course !== props.course ||
        !question.answer?.length ||
        question.subject !== props.subject ||
        (props.type !== -1 && question.type !== props.type)
      ) {
        skipped.add(nextPid)
        catalog.value = catalog.value.filter((item) => item.pid !== nextPid)
        await refreshCatalogOnce()
        continue
      }
      current.value = question
      // 英语段落编号和册中解析均引用原选项标签。
      options.value = question.subject === 1010
        ? question.options
        : shuffleQuestionOptions(question.options, question.type)
      expectedState = states.value.find((s) => s.pid === question.pid)
      expectedRevision = memoryWriteVersion(owner)
      eventId = createEventId()
      correctionId = createEventId()
      failedAttempt = unfinished
      choice.value = []
      submittedChoice.value = unfinished ? [...unfinished.answer] : null
      phase.value = unfinished ? 'wrong' : 'answering'
      await nextTick()
      questionBody.value?.scrollTo({ top: 0 })
      return
    }
  } catch (cause) {
    error.value =
      cause instanceof Error ? cause.message : '题目加载失败，请重试'
  } finally {
    busy.value = false
  }
}
const correctionMessage = '请根据提示选出完整的正确答案，再确认纠正。'
const canSubmit = computed(() =>
  Boolean(
    current.value &&
    choice.value.length &&
    (phase.value !== 'wrong' ||
      isOptionAnswerCorrect(choice.value, current.value.answer)),
  ),
)
function choose(id: number) {
  if (
    busy.value ||
    invalid.value ||
    phase.value === 'correct' ||
    !current.value
  )
    return
  choice.value = toggleQuestionChoice(choice.value, id, current.value.type)
  if (error.value === correctionMessage) error.value = ''
}
async function submit(unknown = false) {
  const question = current.value
  if (!question || busy.value || invalid.value || phase.value === 'correct')
    return
  const answer = unknown ? [] : [...choice.value]
  if (!unknown && !answer.length) return
  const correct = isOptionAnswerCorrect(answer, question.answer)
  const correction = phase.value === 'wrong'
  if (correction && !correct) {
    error.value = correctionMessage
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
      submittedChoice.value = [...saved.answer]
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
useQuestionKeyboard({
  disabled: () => disposed || busy.value || invalid.value || !current.value,
  options: () => options.value,
  canChoose: () => phase.value !== 'correct',
  choose,
  enter: () => {
    if (phase.value === 'correct') void next()
    else void submit()
  },
  next: () => {
    if (phase.value === 'correct') void next()
  },
  unknown: () => {
    if (phase.value === 'answering') void submit(true)
  },
})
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
  <div class="question-render-wrapper">
    <header class="question-render-info">
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="md"
        class="size-9 justify-center p-1.5"
        :ui="{ leadingIcon: 'size-6' }"
        aria-label="返回选择科目"
        title="返回选择科目"
        :disabled="busy"
        @click="emit('back')"
      />
      <span class="text-sm"
        >{{ questions.renderQuestionSubject(course, subject) }} · 记忆</span
      >
      <div class="question-render-info__id">
        {{ current?.pid }}
        <span
          v-if="current?.difficulty"
          class="ml-2 text-(--color-primary)"
          :title="`难度 ${current.difficulty} / 5（参考估算）`"
          >{{ '★'.repeat(current.difficulty)
          }}{{ '☆'.repeat(5 - current.difficulty) }}</span
        >
      </div>
    </header>
    <div class="question-render-questions">
      <div ref="questionBody" class="question-render-question">
        <p v-if="error" role="alert" class="mb-3 text-sm text-error">
          {{ error }}
        </p>
        <p v-if="invalid" role="alert" class="mb-3">
          应用或账号已更新，请刷新页面后继续。本机记录已保留。
        </p>
        <StudySpinner v-if="busy && !current" />
        <ReadingLayout v-else-if="current" :pid="current.pid" :content="current.content" v-slot="{ stem }">
          <div class="question-type">
            {{ questions.renderQuestionType(current.type) }}
          </div>
          <p
            v-if="knowledgeLabel"
            class="mb-2 text-sm text-(--color-base--subtle)"
          >
            {{ knowledgeLabel }}
          </p>
          <QuestionContent class="question-content" :html="stem" />
          <QuestionOptions
            :options="options"
            :type="current.type"
            :choice="choice"
            :answer="current.answer"
            :show-answer="phase !== 'answering'"
            :correcting="phase === 'wrong'"
            :incorrect-choice="phase === 'wrong' ? submittedChoice || [] : []"
            :disabled="busy || invalid || phase === 'correct'"
            @choose="choose"
          />
          <div
            v-if="phase !== 'answering'"
            class="mt-4 space-y-2"
            aria-live="polite"
          >
            <p v-if="phase === 'wrong'" class="font-medium text-error">
              已加入记忆错题，请重新选择正确答案完成纠正
            </p>
            <QuestionExplanation :question="current" />
          </div>
        </ReadingLayout>
        <div v-else-if="!busy" class="space-y-4 py-10">
          <h2 class="text-xl font-semibold">
            {{ error ? '暂时无法继续' : '本轮记忆任务已完成' }}
          </h2>
          <p class="text-sm text-(--color-base--subtle)">
            当前范围没有新题或到期复习题。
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
    <div class="question-render-tools">
      <div v-if="current" class="question-answer">
        <QuestionAnswerComparison
          v-if="submittedChoice !== null"
          :choice="submittedLabels"
          :answer="answerLabels"
          :correct="phase === 'correct'"
        />
        <div
          class="question-answer-actions ml-auto flex flex-wrap justify-end gap-2"
        >
          <UButton
            v-if="phase === 'correct'"
            icon="i-lucide-fast-forward"
            color="primary"
            variant="solid"
            class="question-answer-action"
            :disabled="busy || invalid"
            @click="next"
            >下一题</UButton
          >
          <template v-else>
            <UButton
              :loading="busy"
              icon="i-lucide-list-check"
              color="primary"
              variant="solid"
              class="question-answer-action"
              :disabled="busy || !canSubmit || invalid"
              @click="submit()"
              >{{ phase === 'wrong' ? '确认纠正，继续' : '检查' }}</UButton
            >
            <UButton
              v-if="phase === 'answering'"
              color="neutral"
              variant="outline"
              class="question-answer-action"
              title="空格：不知道"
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
      </div>
      <div class="question-render-tools__buttons">
        <FontSizeControl />
        <QuestionShareButton
          :question="current"
          :choice="phase === 'answering' ? undefined : submittedChoice"
        />
        <UButton
          v-if="current"
          :icon="marked ? 'i-lucide-bookmark-check' : 'i-lucide-bookmark'"
          :color="marked ? 'primary' : 'neutral'"
          variant="ghost"
          :aria-label="marked ? '取消收藏' : '收藏'"
          :title="marked ? '取消收藏' : '收藏'"
          :aria-pressed="marked"
          :loading="bookmarkBusy"
          :disabled="busy || invalid"
          @click="toggleBookmark"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/styles/question_practice.scss"></style>
