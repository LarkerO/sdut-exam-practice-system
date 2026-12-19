<script lang="ts" setup>
import StudyEmpty from './StudyEmpty.vue'
import ReadingLayout from './ReadingLayout.vue'
import QuestionShareButton from './QuestionShareButton.vue'
import RemoveWrongButton from './RemoveWrongButton.vue'
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
  defineAsyncComponent,
} from 'vue'
import type { SubmissionDetail } from '@sdut/oj-contracts'
import dayjs from 'dayjs'
import {
  useSessionStatistics,
  type SessionMetric,
} from '@/services/session-statistics'
import {
  practiceWriteVersion,
  newPracticeSession,
  createPracticeWriter,
  computeSessionScore,
  type PracticeSession,
} from '@/services/practice-sessions'
import { getAttempts, type PracticeAttempt } from '@/services/learning'
import { latestAttemptResults } from '@/services/answer-sheet'
import { usePracticeSession } from '@/services/use-practice-session'
import { createEventId } from '@/utils/uuid'
import {
  preparingReload,
  databaseReloadRequired,
} from '@/services/local-writes'
import { getWrongQuestionPage } from '@/services/wrong-question-page'
import {
  availableOrder,
  nextUnanswered,
  resumeIndex,
} from '@/services/practice-order'
import { useQuestionKeyboard } from '@/services/question-keyboard'
import QuestionAnswerComparison from './QuestionAnswerComparison.vue'
import QuestionOptions from './QuestionOptions.vue'
import FontSizeControl from './FontSizeControl.vue'
import WrongQuestionSources from './WrongQuestionSources.vue'
import QuestionNavigation from './QuestionNavigation.vue'
import type { ReadingSession } from '@/services/reading-session'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import QuestionExplanation from './QuestionExplanation.vue'
import WrittenAnswer from './WrittenAnswer.vue'
const ojPanel = ref<InstanceType<typeof OjQuestion>>()
const OjQuestion = defineAsyncComponent(() => import('./oj/OjQuestion.vue'))
import * as _ from 'lodash-es'

import { get, type ApiEnvelope } from '@/api/api'
import { debounce } from '@/utils/debounce'

import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'
import { useNotifyStore } from '@/stores/notify'

const props = defineProps<{
  session?: ReadingSession
  practiceSession?: PracticeSession
  resumeSession?: PracticeSession
  reviewOnly?: boolean
}>()
const emit = defineEmits<{
  back: []
  review: [session: PracticeSession]
  position: [value: { pid: string; index: number }]
}>()
const exam = usePracticeSession(
  props.practiceSession,
  () => emit('back'),
  props.reviewOnly,
)
const {
  record: examRecord,
  busy: examBusy,
  error: examError,
  submitted: examSubmitted,
  answered: examAnswered,
} = exam
const examMode = Boolean(props.practiceSession)
let disposed = false
const sessionOwner = studyScope()

const userStore = useUserStore()
const questionStore = useQuestionStore()
const notifyStore = useNotifyStore()

interface UserSetting {
  course: number
  subject: number
  type: number
  sort_column: string
  order: string
}

interface Option {
  id: number
  xx?: string
  txt: string
  tg?: string
  list?: SubOption[]
}

interface SubOption {
  id: number
  xx?: string
  txt: string
}

interface Question {
  index: number
  unique_code: string
  pid: string
  content: string
  category?: string
  knowledge_label?: string
  method?: string
  pitfall?: string
  difficulty?: number
  explanation?: string
  solution_code?: string
  type: number
  options: Option[]
  sub_options: Option[] | null
  answer: string[]
  subject: number
  course: number
  created_time: string
  updated_time: string
  crawl_time: string
  done_count: number
  incorrect_count: number
  status: boolean
  crawl_count: number
}

interface QuestionsResponse {
  questions: Question[]
  sequence: string[]
  stat: {
    course: number | null
    subject: number
    type: number
    order: string
    sort_column: string
    total_questions: number
  }
}

const userSetting = ref<UserSetting>({
  course: 1,
  subject: -1,
  type: -1,
  sort_column: 'pid',
  order: 'asc',
})

const wrongOnly = Boolean(props.session?.wrong_only)
const autoRemoveWrong = Boolean(wrongOnly && props.session?.auto_remove_wrong)
const favoriteOnly = Boolean(props.session?.favorite_only)
const attempts = ref<PracticeAttempt[]>([])
const answerResults = computed(() => latestAttemptResults(attempts.value))
const localResults = ref<Record<string, boolean | null>>({
  ...props.resumeSession?.results,
})
const sessionAnswers = computed(() =>
  Object.values(localResults.value).filter(
    (value): value is boolean => typeof value === 'boolean',
  ),
)
function sheetResult(pid: string) {
  return examMode ? examRecord.value?.results[pid] : localResults.value[pid]
}
const graded = ref(false)
const sessionCorrect = computed(() =>
  examMode
    ? Object.values(examRecord.value?.results || {}).filter(
        (result) => result === true,
      ).length
    : sessionAnswers.value.filter(Boolean).length,
)
useSessionStatistics(
  sessionOwner,
  computed(() => {
    const gradedCount = examMode
      ? Object.values(examRecord.value?.results || {}).filter(
          (result) => typeof result === 'boolean',
        ).length
      : sessionAnswers.value.length
    const metrics: SessionMetric[] =
      examMode && !examSubmitted.value
        ? [
            { label: '模拟测试已答', value: examAnswered.value },
            { label: '总题数', value: examRecord.value?.questions.length || 0 },
          ]
        : [
            {
              label: '本次刷题',
              value: examMode
                ? examRecord.value.questions.length
                : sessionAnswers.value.length,
            },
            {
              label: '错题数量',
              value: examMode
                ? Object.values(examRecord.value.results).filter(
                    (result) => result === false,
                  ).length
                : sessionAnswers.value.length - sessionCorrect.value,
            },
            { label: '正确数量', value: sessionCorrect.value },
            {
              label: '正确率',
              value: gradedCount
                ? (100 * sessionCorrect.value) / gradedCount
                : 0,
              accuracyAttempts: examMode ? gradedCount : gradedCount,
              suffix: '%',
              decimals: gradedCount || examMode ? 1 : 0,
            },
          ]
    if (examMode && examSubmitted.value && examRecord.value?.examBlueprint) {
      const score = computeSessionScore(examRecord.value)
      metrics.unshift({
        label: `模拟得分（满分 ${score.total}）`,
        value: score.earned,
        accuracyAttempts: score.totalQuestions,
        suffix: ' 分',
        decimals: 0,
      })
    }
    if (examMode) {
      const seconds = Math.floor((examRecord.value?.elapsed || 0) / 1000)
      metrics.push({
        label: '用时',
        value: seconds,
        formattedValue: `${Math.floor(seconds / 60)
          .toString()
          .padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`,
      })
    }
    return metrics
  }),
)
const practiceRecord =
  props.session && !examMode
    ? props.resumeSession
      ? (JSON.parse(JSON.stringify(props.resumeSession)) as PracticeSession)
      : newPracticeSession('instant', props.session)
    : null
let recordTick = Date.now()
if (practiceRecord?.draft) {
  const { pid, choice } = practiceRecord.draft
  practiceRecord.drafts ??= {}
  practiceRecord.drafts[pid] ??= choice
  delete practiceRecord.draft
}
const saveSession = createPracticeWriter(practiceRecord, () =>
  notifyStore.addMessage('success', '其他页面已更新记录，本页进度已另存为副本'),
)
const answeredPids = ref(new Set(Object.keys(practiceRecord?.answers ?? {})))
const nextIndex = computed(() => {
  if (!practiceRecord) return undefined
  const index = nextUnanswered(
    sequence.value,
    answeredPids.value,
    currentId.value,
  )
  return index === currentId.value ? 0 : index
})
function saveRecord() {
  if (
    !practiceRecord ||
    restoringSession.value ||
    sessionOwner !== studyScope() ||
    practiceRecord.revision !== practiceWriteVersion(sessionOwner)
  )
    return
  const now = Date.now()
  if (!document.hidden) practiceRecord.elapsed += now - recordTick
  recordTick = now
  const question = currentQuestion.value
  if (question) {
    practiceRecord.config = {
      ...practiceRecord.config,
      seed: randomSeed,
      pid: question.pid,
      index: currentId.value,
    }
    practiceRecord.index = Math.max(
      0,
      practiceRecord.questions.findIndex((q) => q.pid === question.pid),
    )
  }
  if (
    sequence.value.length &&
    sequence.value.every((pid) => pid in practiceRecord.answers)
  )
    practiceRecord.submittedAt = now
  const recordWrites = saveSession(practiceRecord)
  void recordWrites.catch(() =>
    notifyStore.addMessage('failed', '刷题记录未能保存，请检查本机存储'),
  )
  return recordWrites
}
async function leaveSession() {
  if (examMode) {
    await exam.back()
    return
  }
  try {
    await saveRecord()
    emit('back')
  } catch {
    /* Save failure is shown above. */
  }
}
const randomSeed = props.session?.seed ?? createEventId()

const isDone = ref<boolean>(false)
const doneStatus = ref<string[]>([])

const isMark = ref<boolean>(false)

const questions = ref<Question[]>([])
const questionsInfo = ref<QuestionsResponse['stat']>({
  course: 1,
  subject: -1,
  type: -1,
  order: 'asc',
  sort_column: 'pid',
  total_questions: 0,
})

const sequence = ref<string[]>([])
let liveSequence: string[] = []
let positions = new Map<string, number>()

const currentId = ref<number>(1)
const isLoadQuestion = ref<boolean>(examMode)
watch(examBusy, (value) => {
  if (examMode) isLoadQuestion.value = value
})
const loadFailed = ref(false)

const isSheetsActive = ref<boolean>(false)
const questionRefs = ref<(HTMLElement | null)[]>([])

const minIndex = ref<number>(1)
const maxIndex = ref<number>(1)

const userChoice = ref<string[] | string[][]>([])

const showAnswer = ref<boolean>(false)
const isAnswerCorrect = ref<boolean>(false)

const showQuestionDetail = ref<boolean>(false)

const categories = ref<string[]>([])
const knowledge = ref<string[]>([])

if (props.session) {
  const { course, subject, type, sort_column, order } = props.session
  userSetting.value = { course, subject, type, sort_column, order }
  categories.value = [...props.session.categories]
  knowledge.value = [...props.session.knowledge]
}

const updatingDone = new Set<string>()
const updatingBookmark = new Set<string>()
const updateDone = async () => {
  const question = currentQuestion.value
  if (
    !question ||
    !userStore.setting.auto_save_progress ||
    updatingDone.has(question.pid)
  )
    return
  const done = !isDone.value
  updatingDone.add(question.pid)
  try {
    if (done)
      await userStore.addProgress(
        question.pid,
        question.course,
        question.subject,
        question.type,
      )
    else await userStore.deleteProgress(question.pid)
    if (currentQuestion.value?.pid === question.pid) isDone.value = done
  } catch {
    notifyStore.addMessage('failed', '本机进度未能保存，请检查浏览器存储后重试')
  } finally {
    updatingDone.delete(question.pid)
  }
}

const updateBookmark = async () => {
  const question = currentQuestion.value
  if (!question || updatingBookmark.has(question.pid)) return
  const marked = !isMark.value
  isMark.value = marked
  updatingBookmark.add(question.pid)
  try {
    if (marked)
      await userStore.addStar(
        question.pid,
        question.course,
        question.subject,
        question.type,
      )
    else await userStore.deleteStar(question.pid)
  } catch {
    if (currentQuestion.value?.pid === question.pid) isMark.value = !marked
    notifyStore.addMessage('failed', '本机收藏未能保存，请检查浏览器存储后重试')
  } finally {
    updatingBookmark.delete(question.pid)
  }
}

const renderQuestionCourse = (course: number | null) => {
  if (!course) return
  const result = questionStore.renderQuestionCourse(course)
  return result
}

const renderQuestionSubject = (course: number, subject: number) => {
  const result = questionStore.renderQuestionSubject(course, subject)
  return result
}

const renderQuestionType = (type: number) => {
  const result = questionStore.renderQuestionType(type)
  return result
}

let pageRequest = 0
let nextPrefetchRequest = 0
let prevPrefetchRequest = 0
async function fetchPage(index: number) {
  const config = {
    ...userSetting.value,
    types: props.session?.types,
    categories: categories.value,
    knowledge: knowledge.value,
  }
  if (wrongOnly || favoriteOnly)
    return getWrongQuestionPage<Question>(
      {
        ...config,
        wrong_only: wrongOnly,
        favorite_only: favoriteOnly,
        seed: randomSeed,
      },
      { index },
    )
  const response = await get<ApiEnvelope<QuestionsResponse>>(
    '/question/practice',
    {
      ...config,
      types: undefined,
      type: config.types?.join(',') || config.type,
      random_seed: randomSeed,
      categories: config.categories.join('|'),
      knowledge: config.knowledge.join('|'),
      index,
    },
  )
  return response.data.data
}

async function getQuestions(index?: number, prefetch?: 'next' | 'prev') {
  if (
    disposed ||
    sessionOwner !== studyScope() ||
    (prefetch && isLoadQuestion.value)
  )
    return
  const epoch = prefetch ? pageRequest : ++pageRequest
  const token =
    prefetch === 'next'
      ? ++nextPrefetchRequest
      : prefetch === 'prev'
        ? ++prevPrefetchRequest
        : 0
  const stale = () =>
    disposed ||
    sessionOwner !== studyScope() ||
    epoch !== pageRequest ||
    (prefetch === 'next' && token !== nextPrefetchRequest) ||
    (prefetch === 'prev' && token !== prevPrefetchRequest)
  if (!prefetch) {
    loadFailed.value = false
    isLoadQuestion.value = true
  }
  try {
    const pid = index ? sequence.value[index - 1] : undefined
    const start = pid ? liveSequence.indexOf(pid) + 1 : 1
    let page = await fetchPage(start || 1)
    if (stale()) return
    // A changed filter result can move the target while the request is in flight.
    if (pid && !prefetch && !page.questions.some((q) => q.pid === pid)) {
      if (!page.sequence.length) page = await fetchPage(1)
      if (stale()) return
      const updated = page.sequence.indexOf(pid)
      if (updated < 0) throw new Error('题目暂不可用')
      page = await fetchPage(updated + 1)
      if (stale()) return
      if (!page.questions.some((q) => q.pid === pid))
        throw new Error('题目暂不可用')
    }
    if (!index) {
      sequence.value = practiceRecord
        ? availableOrder(practiceRecord, page.sequence)
        : page.sequence
      positions = new Map(sequence.value.map((id, i) => [id, i + 1]))
      questionsInfo.value = {
        ...userSetting.value,
        total_questions: sequence.value.length,
      }
      questions.value = []
    }
    if (page.sequence.length) liveSequence = page.sequence
    // Never mix a server page number with the saved answer-sheet position.
    const cached = new Set(questions.value.map((q) => q.pid))
    for (const question of page.questions) {
      const position = positions.get(question.pid)
      if (!position || cached.has(question.pid)) continue
      questions.value.push({ ...question, index: position })
      cached.add(question.pid)
    }
    questions.value.sort((a, b) => a.index - b.index)
  } catch {
    if (prefetch || stale()) return
    loadFailed.value = true
    notifyStore.addMessage(
      'failed',
      '题目加载失败，请检查网络或重新打开刷题记录。',
    )
  } finally {
    if (!prefetch && epoch === pageRequest) isLoadQuestion.value = false
  }
}

const currentQuestion = computed(() => {
  if (examMode) {
    const question = examRecord.value?.questions[currentId.value - 1]
    return question
      ? ({ ...question, index: currentId.value } as unknown as Question)
      : null
  }
  return (
    questions.value.find((question) => question.index === currentId.value) ||
    null
  )
})
const isOjQuestion = computed(
  () =>
    currentQuestion.value?.type === 10 || currentQuestion.value?.type === 11,
)
const ojSessionId = computed(
  () => practiceRecord?.id || examRecord.value?.id || randomSeed,
)
const ojShowPrompt = ref(true)
const ojShowEditor = ref(true)
const ojShowConsole = ref(true)
function toggleOjPrompt() {
  if (ojShowPrompt.value && !ojShowEditor.value) {
    ojShowEditor.value = true
  }
  ojShowPrompt.value = !ojShowPrompt.value
}
function toggleOjEditor() {
  if (ojShowEditor.value && !ojShowPrompt.value) {
    ojShowPrompt.value = true
  }
  ojShowEditor.value = !ojShowEditor.value
}
function toggleOjConsole() {
  if (!ojShowEditor.value) ojShowEditor.value = true
  ojShowConsole.value = !ojShowConsole.value
}

function handleOjGraded(submission: SubmissionDetail) {
  if (
    disposed ||
    sessionOwner !== studyScope() ||
    submission.mode !== 'submit' ||
    submission.status !== 'finished' ||
    !submission.verdict ||
    submission.verdict === 'SE'
  )
    return
  const question =
    currentQuestion.value?.unique_code === submission.questionCode
      ? currentQuestion.value
      : examMode
        ? (examRecord.value?.questions.find(
            (q) => q.unique_code === submission.questionCode,
          ) as unknown as Question | undefined)
        : questions.value.find((q) => q.unique_code === submission.questionCode)
  if (!question) return
  const correct = submission.verdict === 'AC'
  if (examMode) {
    // Mock exam keeps the highest score across repeated submissions.
    exam.applyOjResult(question.pid, correct)
    if (correct && currentQuestion.value?.pid === question.pid) {
      isAnswerCorrect.value = true
    }
    void exam.refreshOjExamSummary(false)
    return
  }
  localResults.value[question.pid] = correct
  if (currentQuestion.value?.pid === question.pid) {
    isAnswerCorrect.value = correct
    graded.value = true
  }
  if (practiceRecord) {
    if (!practiceRecord.questions.some((item) => item.pid === question.pid))
      practiceRecord.questions.push(JSON.parse(JSON.stringify(question)))
    // Record completion without copying the local editor draft into history.
    practiceRecord.answers[question.pid] = []
    practiceRecord.results[question.pid] = correct
    answeredPids.value.add(question.pid)
    saveRecord()
  }
  // Backend persists practice_attempts idempotently via EventBus; do not call recordAttempt here.
  if (
    currentQuestion.value?.pid === question.pid &&
    !isDone.value &&
    userStore.setting.auto_save_progress
  ) {
    void updateDone()
  }
  if (correct && autoRemoveWrong) {
    void userStore.deleteWrong(question.pid).catch(() => {
      notifyStore.addMessage('failed', '本机错题未能移除，请重试')
    })
  } else if (!correct && userStore.setting.auto_star_question) {
    void userStore
      .addWrong(
        question.pid,
        question.course,
        question.subject,
        question.type,
      )
      .catch(() => {
        notifyStore.addMessage('failed', '本机错题未能保存，请重试')
      })
  }
}

const resetQuestionComplete = () => {
  const pid = currentQuestion.value?.pid
  if (pid && practiceRecord) {
    const answer = practiceRecord.answers[pid]
    graded.value = showAnswer.value = Boolean(answer)
    isAnswerCorrect.value = practiceRecord.results[pid] === true
    userChoice.value = JSON.parse(
      JSON.stringify(answer ?? practiceRecord.drafts?.[pid] ?? []),
    )
    return
  }
  graded.value = examMode && examSubmitted.value
  showAnswer.value = examMode && examSubmitted.value
  userChoice.value =
    examMode && currentQuestion.value
      ? JSON.parse(
          JSON.stringify(
            examRecord.value.answers[currentQuestion.value.pid] || [],
          ),
        )
      : []
  if (examMode && currentQuestion.value)
    isAnswerCorrect.value =
      examRecord.value.results[currentQuestion.value.pid] === true
}

watch(
  [
    () => currentQuestion.value?.pid,
    examSubmitted,
    () =>
      examMode && examRecord.value?.results[currentQuestion.value?.pid || ''],
  ],
  resetQuestionComplete,
)
watch(
  () => examRecord.value?.questions.length,
  () => {
    if (!examMode || !examRecord.value?.questions.length) return
    sequence.value = examRecord.value.questions.map((question) => question.pid)
    questionsInfo.value = {
      ...userSetting.value,
      total_questions: sequence.value.length,
    }
    currentId.value = Math.max(
      1,
      Math.min(sequence.value.length, examRecord.value.index + 1),
    )
    resetQuestionComplete()
  },
  { immediate: true },
)
watch(
  () => examRecord.value?.index,
  (index) => {
    if (examMode && index !== undefined) currentId.value = index + 1
  },
)

const prevQuestion = () => {
  toQuestionByIndex(currentId.value - 1)
}

async function reviewPractice() {
  if (!practiceRecord || disposed || sessionOwner !== studyScope()) return
  try {
    await saveRecord()
    if (!disposed && sessionOwner === studyScope()) emit('review', practiceRecord)
  } catch {
    // saveRecord reports the failure and leaves the answers on screen.
  }
}

const nextQuestion = () => {
  toQuestionByIndex(nextIndex.value ?? currentId.value + 1)
}

const activeSheets = () => {
  isSheetsActive.value = !isSheetsActive.value
}

watch(isSheetsActive, (newVal) => {
  if (newVal) {
    nextTick(() => {
      const currentElement = questionRefs.value[currentId.value - 1]
      if (currentElement) {
        currentElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'start',
        })
      }
    })
  }
})

let navigationVersion = 0
const toQuestionByIndex = async (indexNumber: number) => {
  if (
    disposed ||
    indexNumber < 1 ||
    indexNumber > questionsInfo.value.total_questions
  )
    return
  if (examMode) {
    if (examBusy.value || exam.invalid.value) return
    exam.setIndex(indexNumber - 1)
    currentId.value = indexNumber
    isSheetsActive.value = false
    return
  }
  const version = ++navigationVersion
  if (!questions.value.some((question) => question.index === indexNumber)) {
    const targetPid = sequence.value[indexNumber - 1]
    const recorded = targetPid
      ? practiceRecord?.questions.find((q) => q.pid === targetPid)
      : undefined
    if (recorded) {
      questions.value.push({
        ...(recorded as unknown as Question),
        index: indexNumber,
      })
      questions.value.sort((a, b) => a.index - b.index)
    } else {
      await getQuestions(indexNumber)
    }
  }
  if (
    disposed ||
    version !== navigationVersion ||
    !questions.value.some((question) => question.index === indexNumber)
  )
    return
  currentId.value = indexNumber
  isSheetsActive.value = false
}

const debouncedWatchHandler = debounce((newVal: number) => {
  if (disposed || restoringSession.value || examMode || !questions.value.length)
    return
  let min = questions.value[0].index
  let max = questions.value[questions.value.length - 1].index

  if (newVal - min > 20) {
    questions.value = questions.value.filter((q) => q.index >= newVal - 20)
    if (!questions.value.length) return
    min = questions.value[0].index
    max = questions.value[questions.value.length - 1].index
  }

  minIndex.value = min
  maxIndex.value = max

  if (max - newVal <= 5 && max < sequence.value.length)
    void getQuestions(max + 1, 'next')
  if (newVal - min < 5 && min > 1)
    void getQuestions(Math.max(1, min - 10), 'prev')
}, 750)

watch(currentId, (index) => {
  if (!examMode && sequence.value[index - 1]) debouncedWatchHandler(index)
})

const saveDraft = debounce(() => {
  if (!disposed) saveRecord()
}, 400)
function updateDraft() {
  if (examMode) return exam.update(userChoice.value)
  const pid = currentQuestion.value?.pid
  if (!practiceRecord || !pid || graded.value || restoringSession.value) return
  const drafts = (practiceRecord.drafts ??= {})
  delete drafts[pid]
  if (
    userChoice.value.some((item) =>
      typeof item === 'string' ? item.trim() : item.length,
    )
  )
    drafts[pid] = userChoice.value
  saveDraft()
}
const addChoice = (id: number, type?: string, subOptionId?: number) => {
  if (
    showAnswer.value ||
    (examMode && (examBusy.value || exam.invalid.value || examSubmitted.value))
  )
    return

  const stringId = id.toString()

  if (type === 'sub_options' && subOptionId !== undefined) {
    if (!Array.isArray(userChoice.value[subOptionId - 1])) {
      ;(userChoice.value as string[][])[subOptionId - 1] = []
    }

    const subChoiceArray = (userChoice.value as string[][])[subOptionId - 1]

    const indexInSub = subChoiceArray.indexOf(stringId)

    if (indexInSub === -1) {
      subChoiceArray.push(stringId)
    } else {
      subChoiceArray.splice(indexInSub, 1)
    }
  } else if (
    currentQuestion.value?.type === 0 ||
    currentQuestion.value?.type === 2
  ) {
    userChoice.value = [stringId]
  } else {
    const index = (userChoice.value as string[]).indexOf(stringId)

    if (index === -1) {
      ;(userChoice.value as string[]).push(stringId)
    } else {
      ;(userChoice.value as string[]).splice(index, 1)
    }
  }
  updateDraft()
}
function updateWrittenDraft(answer: string[]) {
  userChoice.value = answer
  updateDraft()
}

const checkAnswerCorrect = () => {
  return _.isEqual(
    _.sortBy(userChoice.value),
    _.sortBy(currentQuestion.value?.answer || []),
  )
}

const isArrayEmpty = (arr: string[] | string[][]): Boolean => {
  return (
    _.isEmpty(arr) ||
    arr.every((item) => Array.isArray(item) && isArrayEmpty(item))
  )
}

const renderAnswerNumber = (
  type: number,
  answer: string[] | string[][],
  options: { id: number; xx?: string; txt: string }[],
  subOptions?: Option[] | null,
) => {
  if (type === 2) {
    return (answer as string[])
      .map((a) => {
        const option = options.find((opt) => opt.id.toString() === a)
        if (option) {
          return option.txt === '对' ? 'T' : 'F'
        }
        return ''
      })
      .join('')
  }

  if (Array.isArray(answer[0])) {
    return (answer as string[][])
      .map((subAnswer, index) => {
        const currentSubOptions =
          subOptions && subOptions[index] ? subOptions[index].list || [] : []
        return subAnswer
          .map((a) => {
            const option = currentSubOptions.find(
              (opt) => opt.id.toString() === a,
            )
            return option?.xx || ''
          })
          .join('')
      })
      .join('-')
  } else {
    return (answer as string[])
      .map((a) => options.find((opt) => opt.id.toString() === a)?.xx || '')
      .sort()
      .join('')
  }
}

const checkAnswer = (correct?: boolean, writtenAnswer?: string[]) => {
  if (examMode) return
  if (
    showAnswer.value ||
    graded.value ||
    !currentQuestion.value ||
    typeof localResults.value[currentQuestion.value.pid] === 'boolean' ||
    isLoadQuestion.value ||
    disposed ||
    sessionOwner !== studyScope()
  )
    return
  graded.value = true
  showAnswer.value = true
  // Keep ungradable responses in this session without reporting a wrong attempt.
  const gradable = Boolean(currentQuestion.value.answer?.length)
  isAnswerCorrect.value =
    typeof correct === 'boolean' ? correct : checkAnswerCorrect()

  if (currentQuestion.value) {
    if (writtenAnswer) userChoice.value = writtenAnswer
    const result = gradable ? isAnswerCorrect.value : null
    localResults.value[currentQuestion.value.pid] = result
    if (practiceRecord) {
      const q = currentQuestion.value
      if (!practiceRecord.questions.some((item) => item.pid === q.pid))
        practiceRecord.questions.push(JSON.parse(JSON.stringify(q)))
      practiceRecord.answers[q.pid] = JSON.parse(
        JSON.stringify(writtenAnswer || userChoice.value),
      )
      practiceRecord.results[q.pid] = result
      if (practiceRecord.drafts) delete practiceRecord.drafts[q.pid]
      answeredPids.value.add(q.pid)
      saveRecord()
    }
    if (!gradable) return
    void userStore.recordAttempt(
      currentQuestion.value,
      isAnswerCorrect.value,
      writtenAnswer || userChoice.value,
    )
  }

  if (!isDone.value && userStore.setting.auto_save_progress) {
    updateDone()
  }

  if (isAnswerCorrect.value && autoRemoveWrong) {
    const question = currentQuestion.value
    if (question)
      void userStore.deleteWrong(question.pid).catch(() => {
        notifyStore.addMessage('failed', '本机错题未能移除，请重试')
      })
  } else if (!isAnswerCorrect.value && userStore.setting.auto_star_question) {
    const question = currentQuestion.value
    if (question)
      void userStore
        .addWrong(
          question.pid,
          question.course,
          question.subject,
          question.type,
        )
        .catch(() => {
          notifyStore.addMessage('failed', '本机错题未能保存，请重试')
        })
  }
}

const showQuestionAnswer = () => {
  if (graded.value || (examMode && !examSubmitted.value)) return
  showAnswer.value = !showAnswer.value
}

useQuestionKeyboard({
  disabled: () =>
    disposed ||
    (examMode && (examBusy.value || exam.invalid.value)) ||
    isLoadQuestion.value ||
    preparingReload.value ||
    databaseReloadRequired.value,
  options: () => currentQuestion.value?.options || [],
  canChoose: () =>
    Boolean(
      currentQuestion.value &&
      [0, 1, 2].includes(currentQuestion.value.type) &&
      !showAnswer.value,
    ),
  choose: addChoice,
  enter: () => {
    if (isOjQuestion.value) return
    if (examMode) {
      if (!isArrayEmpty(userChoice.value)) nextQuestion()
      return
    }
    if (showAnswer.value) nextQuestion()
    else if (!isArrayEmpty(userChoice.value) && currentQuestion.value)
      checkAnswer()
    else notifyStore.addMessage('failed', '未选择答案')
  },
  previous: prevQuestion,
  next: nextQuestion,
})

const updateQuestionDetail = () => {
  showQuestionDetail.value = !showQuestionDetail.value
}

watch(
  [currentQuestion, studyRecordVersion],
  async ([newQuestion]) => {
    const owner = studyScope()
    const revision = studyRecordVersion.value
    try {
      const [progress, stars, history] = await Promise.all([
        userStore.getAllProgress(),
        userStore.getFolderContent(),
        getAttempts(),
      ])
      if (
        owner !== studyScope() ||
        revision !== studyRecordVersion.value ||
        newQuestion?.pid !== currentQuestion.value?.pid
      )
        return
      attempts.value = history
      doneStatus.value = progress.map((item) => item.pid)
      if (!newQuestion || !updatingDone.has(newQuestion.pid))
        isDone.value = progress.some((item) => item.pid === newQuestion?.pid)
      if (!newQuestion || !updatingBookmark.has(newQuestion.pid))
        isMark.value = stars.some((item) => item.pid === newQuestion?.pid)
    } catch {
      /* Preserve current indicators when local storage read fails transiently. */
    }
  },
  { immediate: true },
)

const formatMileTimestamp = (timestamp: string | number): string => {
  return dayjs(Number(timestamp)).format('YYYY-MM-DD HH:mm:ss')
}

const restoringSession = ref(!examMode)
const loadSession = async () => {
  restoringSession.value = true
  currentId.value = 0
  await getQuestions()
  if (disposed || loadFailed.value || !sequence.value.length) return
  const saved = props.session
  const savedIndex = saved?.pid ? sequence.value.indexOf(saved.pid) : -1
  const fallbackIndex = Math.min(
    Math.max(1, saved?.index || 1),
    sequence.value.length,
  )
  const target =
    practiceRecord && props.resumeSession
      ? resumeIndex(practiceRecord, sequence.value)
      : savedIndex >= 0
        ? savedIndex + 1
        : fallbackIndex
  if (!questions.value.some((q) => q.index === target))
    await getQuestions(target)
  if (
    disposed ||
    loadFailed.value ||
    !questions.value.some((q) => q.index === target)
  )
    return
  currentId.value = target
  await nextTick()
  if (disposed) return
  restoringSession.value = false
  const question = currentQuestion.value
  if (question) {
    emit('position', { pid: question.pid, index: question.index })
    saveRecord()
  }
}
watch(
  () => currentQuestion.value?.pid,
  () => {
    const question = currentQuestion.value
    if (question && !disposed && !restoringSession.value)
      emit('position', { pid: question.pid, index: question.index })
  },
  { flush: 'post' },
)

let recordTimer: ReturnType<typeof setInterval>
function finishRecord() {
  saveRecord()
}
function recordVisibility() {
  saveRecord()
  recordTick = Date.now()
}
onMounted(() => {
  if (examMode) return
  recordTimer = setInterval(() => {
    if (practiceRecord?.questions.length) saveRecord()
  }, 5000)
  window.addEventListener('pagehide', finishRecord)
  document.addEventListener('visibilitychange', recordVisibility)
  loadSession()
})

onBeforeUnmount(() => {
  clearInterval(recordTimer)
  window.removeEventListener('pagehide', finishRecord)
  document.removeEventListener('visibilitychange', recordVisibility)
  saveRecord()
  disposed = true
})
</script>

<template>
  <div
    class="question-render-wrapper"
    :class="{ loading: isLoadQuestion && questions.length <= 0 }"
  >
    <div v-if="examError" role="alert" class="p-3 text-sm text-error">
      {{ examError }}
      <UButton color="neutral" variant="ghost" @click="exam.retry"
        >重试</UButton
      >
    </div>
    <StudyEmpty
      v-if="!isLoadQuestion && !currentQuestion"
      class="my-auto overflow-y-auto"
    >
      {{
        loadFailed
          ? '题目加载失败，请检查网络后重试。'
          : favoriteOnly
            ? '当前筛选下暂无收藏题。'
            : wrongOnly
              ? '当前科目暂无符合条件的错题，可返回调整筛选条件。'
              : '没有匹配的题目，请调整科目、题型或标签。'
      }}
      <template #actions>
        <div class="flex flex-wrap justify-center gap-2">
          <UButton
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            @click="leaveSession()"
            >返回选择科目</UButton
          >
          <UButton
            v-if="loadFailed"
            icon="i-lucide-refresh-cw"
            color="neutral"
            @click="loadSession"
            >重新加载</UButton
          >
        </div>
      </template>
    </StudyEmpty>
    <div
      class="question-render-info"
      v-if="(!isLoadQuestion || questions.length > 0) && currentQuestion"
    >
      <QuestionNavigation
        :index="currentQuestion?.index ?? 1"
        :total="questionsInfo.total_questions"
        :busy="isLoadQuestion"
        :next-index="nextIndex"
        @back="leaveSession()"
        @navigate="toQuestionByIndex"
      />
      <div v-if="examMode" class="flex flex-wrap items-center gap-2 text-sm">
        <span
          >{{
            examRecord.mode === 'instant'
              ? '即时反馈记录'
              : examSubmitted
                ? '模拟测试分析'
                : '模拟测试'
          }}
        </span>
        <span class="text-(--color-base--subtle)">{{
          examSubmitted
            ? examRecord.submittedAt
              ? `交卷于 ${new Date(examRecord.submittedAt).toLocaleString()}`
              : ''
            : `已答 ${examAnswered} / ${questionsInfo.total_questions}`
        }}</span>
        <UBadge
          v-if="exam.ojPendingCount.value > 0"
          color="primary"
          variant="subtle"
          size="xs"
        >
          OJ 判题中（{{ exam.ojPendingCount.value }} 题）
        </UBadge>
        <UButton
          v-if="exam.ojFailedSystemCount.value > 0"
          size="xs"
          color="warning"
          variant="soft"
          icon="i-lucide-refresh-cw"
          :loading="exam.ojSummaryLoading.value"
          @click="exam.requeueOjSe"
        >
          重新判题 (SE {{ exam.ojFailedSystemCount.value }})
        </UButton>
      </div>
      <div
        class="question-render-info__id"
        @click="activeSheets"
        v-tippy="{ appendTo: 'parent', content: '' }"
      >
        {{ currentQuestion?.pid }}
        <span
          v-if="currentQuestion?.difficulty"
          class="ml-2 text-(--color-primary)"
          :title="`难度 ${currentQuestion.difficulty} / 5（参考估算）`"
          >{{ '★'.repeat(currentQuestion.difficulty)
          }}{{ '☆'.repeat(5 - currentQuestion.difficulty) }}</span
        >
      </div>
      <div
        class="question-render-info__sheets"
        :class="{ active: isSheetsActive }"
      >
        <div class="question-render-info__title">
          答题卡<span v-if="!examMode">
            · 对错仅计本次，下划线表示以往答过</span
          >
        </div>
        <div class="question-render-info__wrapper">
          <div
            class="question-render-info__sheet"
            v-for="n in questionsInfo?.total_questions"
            :key="n"
            :ref="(el) => (questionRefs[n - 1] = el as HTMLElement)"
            :class="{
              current: currentId === n,
              'underline underline-offset-4':
                !examMode &&
                !answeredPids.has(sequence[n - 1]) &&
                answerResults[sequence[n - 1]] !== undefined,
              done: sheetResult(sequence[n - 1]) === true,
              wrong: sheetResult(sequence[n - 1]) === false,
              answered: examMode
                ? !examSubmitted && exam.complete(examRecord.questions[n - 1])
                : localResults[sequence[n - 1]] === null,
            }"
            @click="toQuestionByIndex(n)"
            :pid="sequence[n - 1]"
          >
            {{ n }}
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="isLoadQuestion || currentQuestion"
      class="question-render-questions"
    >
      <div
        class="question-render-question"
        :class="{ 'is-oj': isOjQuestion }"
        v-if="(!isLoadQuestion || questions.length > 0) && currentQuestion"
      >
        <div
          class="question-loading-near"
          v-if="isLoadQuestion && questions.length > 0"
        >
          {{ minIndex }} ~ {{ maxIndex
          }}<span class="material-icons">autorenew</span>
        </div>
        <OjQuestion
          ref="ojPanel"
          v-if="isOjQuestion"
          :key="`${currentQuestion.unique_code}:${examSubmitted}`"
          v-model:show-prompt="ojShowPrompt"
          v-model:show-editor="ojShowEditor"
          v-model:show-console="ojShowConsole"
          :question="currentQuestion"
          :type-label="renderQuestionType(currentQuestion.type)"
          :session-id="ojSessionId"
          :has-next="
            nextIndex === undefined
              ? currentId < questionsInfo.total_questions
              : nextIndex > 0
          "
          @next="nextQuestion"
          :exam-mode="examMode"
          :exam-submitted="examMode && examSubmitted"
          :exam-best-passed="
            examMode && examRecord?.results[currentQuestion.pid] === true
          "
          :exam-attempts="
            examMode
              ? exam.ojExamSummary.value?.questions.find(
                  (q) => q.questionCode === currentQuestion?.unique_code,
                )?.attempts
              : undefined
          "
          :initial-code="
            examMode
              ? String(examRecord?.answers[currentQuestion.pid]?.[0] || '')
              : undefined
          "
          @code-change="
            examMode && exam.updateOjCode(currentQuestion.pid, $event)
          "
          @graded="handleOjGraded"
        />
        <ReadingLayout v-else :pid="currentQuestion.pid" :content="currentQuestion.content" v-slot="{ stem }">
        <div class="question-type">
          {{ renderQuestionType(currentQuestion?.type ?? 0) }}
        </div>
        <p
          v-if="currentQuestion.category"
          class="mb-2 text-sm text-(--color-base--subtle)"
        >
          {{ currentQuestion.category }}
        </p>
        <WrongQuestionSources
          v-if="wrongOnly && currentQuestion"
          :pid="currentQuestion.pid"
        />
        <QuestionContent
          class="question-content"
          :html="stem"
        />
        <WrittenAnswer
          v-if="currentQuestion.type === 3 || currentQuestion.type === 4"
          :key="currentQuestion.pid"
          :question="currentQuestion"
          :deferred="examMode || graded"
          :disabled="examMode && (examBusy || exam.invalid.value)"
          :model-value="userChoice as string[]"
          :review="examMode ? examSubmitted : graded"
          :review-correct="
            examMode
              ? examRecord.results[currentQuestion.pid]
              : localResults[currentQuestion.pid]
          "
          @update:model-value="updateWrittenDraft"
          @graded="checkAnswer"
        />
        <UButton
          v-if="
            showAnswer &&
            (currentQuestion.type === 3 || currentQuestion.type === 4)
          "
          class="mt-4"
          :disabled="nextIndex === 0"
          @click="nextQuestion"
          >下一题</UButton
        >
        <QuestionOptions
          v-if="currentQuestion && currentQuestion.options"
          :options="currentQuestion.options"
          :type="currentQuestion.type"
          :choice="userChoice.flat()"
          :answer="currentQuestion.answer"
          :show-answer="showAnswer"
          :disabled="
            showAnswer || isLoadQuestion || (examMode && examSubmitted)
          "
          @choose="addChoice"
        />
        <div class="question-sub-options" v-else>
          <div
            class="question-sub-option"
            v-for="(sub_option, index) in currentQuestion?.sub_options"
            :key="index"
          >
            <div
              class="question-sub-option__content"
              v-html="sub_option.tg"
            ></div>
            <div
              class="question-option"
              v-for="option in sub_option.list"
              :key="option.id"
              @click="addChoice(option.id, 'sub_options', index + 1)"
              :class="{
                selected:
                  Array.isArray(userChoice[index]) &&
                  userChoice[index].includes(option.id.toString()),
                answer:
                  showAnswer &&
                  currentQuestion.answer[index].includes(option.id.toString()),
                error:
                  showAnswer &&
                  !currentQuestion.answer[index].includes(
                    option.id.toString(),
                  ) &&
                  userChoice[index] &&
                  userChoice[index].includes(option.id.toString()),
              }"
            >
              <div class="question-option-number">
                {{
                  currentQuestion?.type !== 2
                    ? option.xx
                    : option.txt === '对'
                      ? 'T'
                      : 'F'
                }}
              </div>
              <QuestionContent
                class="question-option-content"
                :html="option.txt"
              />
            </div>
          </div>
        </div>
        <QuestionExplanation
          v-if="
            showAnswer &&
            currentQuestion.type !== 3 &&
            currentQuestion.type !== 4
          "
          :question="currentQuestion"
        />
        </ReadingLayout>
      </div>
      <div class="question-render-loading" v-else>
        <span class="material-icons">autorenew</span>
      </div>
    </div>
    <div class="question-render-tools">
      <div
        class="question-answer"
        v-if="
          currentQuestion &&
          !isOjQuestion &&
          (examMode || ![3, 4].includes(currentQuestion.type)) &&
          !isArrayEmpty(userChoice)
        "
      >
        <QuestionAnswerComparison
          v-if="
            showAnswer &&
            currentQuestion &&
            currentQuestion.answer?.length &&
            ![3, 4].includes(currentQuestion.type)
          "
          :choice="
            renderAnswerNumber(
              currentQuestion.type,
              userChoice,
              currentQuestion.options || [],
              currentQuestion.sub_options || [],
            ) || '—'
          "
          :answer="
            renderAnswerNumber(
              currentQuestion.type,
              currentQuestion.answer || [],
              currentQuestion.options || [],
              currentQuestion.sub_options || [],
            )
          "
          :correct="isAnswerCorrect"
        />
        <UButton
          @click="checkAnswer()"
          v-if="!showAnswer && !examMode"
          color="primary"
          variant="solid"
          class="question-answer-action"
          icon="i-lucide-list-check"
          v-tippy="{
            appendTo: 'parent',
            content:
              '其实电脑上可以按数字键选择选项（如按2对应B、按5对应E）、按左右键切题和回车键确定题目哦，点来点去有点累。',
          }"
        >
          检查
        </UButton>
        <UButton
          v-else-if="showAnswer && nextIndex === 0 && practiceRecord"
          class="question-answer-action"
          icon="i-lucide-chart-column"
          @click="reviewPractice"
        >
          查看分析
        </UButton>
        <UButton
          @click="nextQuestion"
          v-else-if="showAnswer || examMode"
          color="primary"
          variant="solid"
          class="question-answer-action"
          icon="i-lucide-fast-forward"
        >
          下一题
        </UButton>
      </div>
      <div
        class="question-render-tools__buttons"
        :class="{ 'w-full': examMode && !examSubmitted }"
      >
        <FontSizeControl />
        <div
          v-if="isOjQuestion"
          class="hidden items-center gap-0.5 lg:flex"
          role="group"
          aria-label="OJ 面板开关"
        >
          <UButton
            size="xs"
            :color="ojShowPrompt ? 'primary' : 'neutral'"
            :variant="ojShowPrompt ? 'soft' : 'ghost'"
            icon="i-lucide-panel-left"
            :aria-pressed="ojShowPrompt"
            aria-label="显示或隐藏题目区域"
            content="显示/隐藏题目区域"
            v-tippy="{ appendTo: 'parent' }"
            @click="toggleOjPrompt"
          />
          <UButton
            size="xs"
            :color="ojShowEditor ? 'primary' : 'neutral'"
            :variant="ojShowEditor ? 'soft' : 'ghost'"
            icon="i-lucide-panel-right"
            :aria-pressed="ojShowEditor"
            aria-label="显示或隐藏代码区域"
            content="显示/隐藏代码区域"
            v-tippy="{ appendTo: 'parent' }"
            @click="toggleOjEditor"
          />
          <UButton
            size="xs"
            :color="ojShowConsole && ojShowEditor ? 'primary' : 'neutral'"
            :variant="ojShowConsole && ojShowEditor ? 'soft' : 'ghost'"
            icon="i-lucide-panel-bottom"
            :aria-pressed="ojShowConsole && ojShowEditor"
            aria-label="显示或隐藏排查区"
            content="显示/隐藏排查区"
            v-tippy="{ appendTo: 'parent' }"
            @click="toggleOjConsole"
          />
        </div>
        <QuestionShareButton
          :question="currentQuestion"
          :choice="graded ? userChoice : undefined"
          :oj="ojPanel"
          :hide-answer="examMode && !examSubmitted"
        />
        <div
          class="question-render-tools__button material-icons"
          @click="updateDone"
          content="做没做过这题"
          v-tippy="{ appendTo: 'parent' }"
        >
          {{ isDone ? 'check_circle' : 'check_circle_outline' }}
        </div>
        <div
          class="question-render-tools__button material-icons"
          :class="{ active: isMark }"
          @click="updateBookmark"
          :content="isMark ? '取消收藏' : '收藏'"
          v-tippy="{ appendTo: 'parent', touch: false }"
        >
          {{ isMark ? 'bookmark' : 'bookmark_border' }}
        </div>
        <RemoveWrongButton v-if="wrongOnly" :pid="currentQuestion?.pid" />
        <div
          class="question-render-tools__button material-icons"
          v-if="!examMode && !graded && !isOjQuestion"
          @click="showQuestionAnswer"
          content="显示答案"
          v-tippy="{ appendTo: 'parent', touch: false }"
        >
          {{ showAnswer ? 'circle' : 'block' }}
        </div>
        <div
          class="question-render-tools__button material-icons"
          @click="updateQuestionDetail"
          content="题目信息"
          v-tippy="{ appendTo: 'parent' }"
        >
          more_vert
        </div>
        <div
          class="question-tools-info"
          :class="{ active: showQuestionDetail }"
        >
          <div class="question-tools-info__pid">
            <div class="question-tools-info__value">
              {{ currentQuestion?.pid }}
              <span
                v-if="currentQuestion?.difficulty"
                class="ml-2 text-(--color-primary)"
                :title="`难度 ${currentQuestion.difficulty} / 5（参考估算）`"
                >{{ '★'.repeat(currentQuestion.difficulty)
                }}{{ '☆'.repeat(5 - currentQuestion.difficulty) }}</span
              >
            </div>
            <div class="question-tools-info__label">题目编号</div>
            <div class="question-tools-info__tags">
              <div class="question-tools-info__tag">
                {{ renderQuestionCourse(currentQuestion?.course ?? 1) }}
              </div>
              <div class="question-tools-info__tag">
                {{
                  renderQuestionSubject(
                    currentQuestion?.course ?? 1,
                    currentQuestion?.subject ?? 1,
                  )
                }}
              </div>
            </div>
            <div class="question-tools-info__status">
              <div class="active" v-if="currentQuestion?.updated_time ?? false">
                <span class="material-icons">done</span> 已启用
              </div>
              <div class="inactive" v-else>
                <span class="material-icons">close</span> 未启用
              </div>
            </div>
          </div>
          <div class="question-tools-info__list">
            <div class="question-tools-info__item">
              <div class="question-tools-info__value">
                {{ currentQuestion?.crawl_count }}
              </div>
              <div class="question-tools-info__label">出现次数</div>
            </div>
            <div class="question-tools-info__item">
              <div class="question-tools-info__value">
                {{ currentQuestion?.done_count }}
              </div>
              <div class="question-tools-info__label">被完成次数</div>
            </div>
            <div class="question-tools-info__item">
              <div class="question-tools-info__value">
                {{ currentQuestion?.incorrect_count }}
              </div>
              <div class="question-tools-info__label">错误计数</div>
            </div>
            <div class="question-tools-info__item">
              <div class="question-tools-info__value">
                {{ formatMileTimestamp(currentQuestion?.created_time ?? '0') }}
              </div>
              <div class="question-tools-info__label">创建时间</div>
            </div>
            <div class="question-tools-info__item">
              <div class="question-tools-info__value">
                {{ formatMileTimestamp(currentQuestion?.updated_time ?? '0') }}
              </div>
              <div class="question-tools-info__label">更新时间</div>
            </div>
            <div class="question-tools-info__item">
              <div class="question-tools-info__value">
                {{ formatMileTimestamp(currentQuestion?.crawl_time ?? '0') }}
              </div>
              <div class="question-tools-info__label">被获取时间</div>
            </div>
          </div>
        </div>
        <UButton
          v-if="examMode && !examSubmitted"
          size="sm"
          class="ml-auto shrink-0"
          :disabled="
            examBusy ||
            !!examError ||
            examAnswered !== questionsInfo.total_questions ||
            !examAnswered
          "
          @click="exam.submit"
          >交卷并批改</UButton
        >
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped src="@/assets/styles/question_practice.scss"></style>
