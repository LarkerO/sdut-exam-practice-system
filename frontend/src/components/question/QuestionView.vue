<script lang="ts" setup>
import StudyEmpty from './StudyEmpty.vue'
import ReadingLayout from './ReadingLayout.vue'
import { latestAttemptResults } from '@/services/answer-sheet'
import QuestionShareButton from './QuestionShareButton.vue'
import RemoveWrongButton from './RemoveWrongButton.vue'
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
  onBeforeMount,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { getAttempts, type PracticeAttempt } from '@/services/learning'
import { createEventId } from '@/utils/uuid'
import {
  getWrongQuestionPage,
  type QuestionPageRequest,
} from '@/services/wrong-question-page'
import FontSizeControl from './FontSizeControl.vue'
import WrongQuestionSources from './WrongQuestionSources.vue'
import QuestionNavigation from './QuestionNavigation.vue'
import type { ReadingSession } from '@/services/reading-session'
import {
  newViewSession,
  readingWriteVersion,
  saveViewSession,
  type ViewSession,
} from '@/services/view-sessions'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import QuestionExplanation from './QuestionExplanation.vue'
import * as _ from 'lodash-es'

import { get, post } from '@/api/api'
import { debounce } from '@/utils/debounce'

import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'
import { useNotifyStore } from '@/stores/notify'
import { useCardStore } from '@/stores/card'

const route = useRoute()
const router = useRouter()

const isDirectQuestionMode = ref(false)
const directQuestion = ref<Question | null>(null)

const props = defineProps<{
  session?: ReadingSession
  resumeSession?: ViewSession
}>()
const emit = defineEmits<{
  back: []
  position: [value: { pid: string; index: number }]
}>()
let disposed = false
const sessionOwner = studyScope()
const viewRecord =
  props.session && !props.session.favorite_only
    ? props.resumeSession
      ? (JSON.parse(JSON.stringify(props.resumeSession)) as ViewSession)
      : newViewSession(props.session)
    : null
const viewedPidSet = new Set<string>(viewRecord?.viewedPids ?? [])
let lastRecordedPosition: { pid: string; index: number } | null = viewRecord
  ?.config.pid
  ? { pid: viewRecord.config.pid, index: viewRecord.index }
  : null
let recordTick = Date.now()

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
  offset_pid: string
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
const favoriteOnly = Boolean(props.session?.favorite_only)
const history = ref<PracticeAttempt[]>([])
const randomSeed = props.session?.seed ?? createEventId()

const lastUserSetting = ref<UserSetting>({
  course: 1,
  subject: -1,
  type: -1,
  sort_column: 'pid',
  order: 'asc',
})

const isDone = ref<boolean>(false)
const doneStatus = ref<string[]>([])
const answerResults = computed(() => latestAttemptResults(history.value))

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
const nextPid = ref<string | null>(null)
const prevPid = ref<string | null>(null)

const currentId = ref<number>(1)
const isLoadQuestion = ref<boolean>(false)
const loadFailed = ref(false)

const isSheetsActive = ref<boolean>(false)
const questionRefs = ref<(HTMLElement | null)[]>([])
const listContainer = ref<HTMLElement | null>(null)

const minIndex = ref<number>(1)
const maxIndex = ref<number>(1)

const userChoice = ref<string[] | string[][]>([])

const showAnswer = ref<boolean>(true)
const isAnswerCorrect = ref<boolean>(false)

const showQuestionDetail = ref<boolean>(false)

const renderMode = ref<string>('single')

const changeRenderMode = (mode: string) => {
  if (mode !== 'single' && mode !== 'list') {
    return
  }

  renderMode.value = mode
  saveRenderMode()
  if (
    mode === 'single' &&
    lastRecordedPosition &&
    lastRecordedPosition.index !== currentId.value
  ) {
    void toQuestionByIndex(lastRecordedPosition.index)
  }
}

const categories = ref<string[]>([])
const knowledge = ref<string[]>([])

if (props.session) {
  const { course, subject, type, sort_column, order } = props.session
  userSetting.value = { course, subject, type, sort_column, order }
  categories.value = [...props.session.categories]
  knowledge.value = [...props.session.knowledge]
}

const saveRenderMode = (): void => {
  localStorage.setItem('view_render_mode', JSON.stringify(renderMode.value))
}

const readRenderMode = (): string | null => {
  const response: string | null = localStorage.getItem('view_render_mode')
  if (response === null) {
    return null
  }
  return JSON.parse(response)
}

const savedRenderMode = readRenderMode()

if (
  savedRenderMode !== null &&
  (savedRenderMode == 'list' || savedRenderMode == 'single')
) {
  renderMode.value = savedRenderMode
} else {
  saveRenderMode()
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

const addQuestion = (newQuestions: Question[]) => {
  newQuestions.forEach((newQuestion) => {
    const exists = questions.value.some((q) => q.index === newQuestion.index)

    if (!exists) {
      questions.value.push(newQuestion)
    }
  })

  questions.value.sort((a, b) => a.index - b.index)
}

const getQuestions = async (
  params?: QuestionPageRequest,
  callback?: () => void,
) => {
  if (disposed || sessionOwner !== studyScope()) return
  loadFailed.value = false
  isLoadQuestion.value = true

  if (wrongOnly || favoriteOnly) {
    try {
      const page = await getWrongQuestionPage<Question>(
        {
          ...userSetting.value,
          types: props.session?.types,
          categories: categories.value,
          knowledge: knowledge.value,
          wrong_only: wrongOnly,
          favorite_only: favoriteOnly,
          seed: randomSeed,
        },
        params,
      )
      if (disposed || sessionOwner !== studyScope()) return
      addQuestion(page.questions)
      sequence.value = page.sequence
      questionsInfo.value = {
        ...userSetting.value,
        total_questions: page.sequence.length,
      }
      nextPid.value = page.next_pid
      prevPid.value = page.prev_pid
      callback?.()
    } catch {
      loadFailed.value = true
      if (!disposed)
        notifyStore.addMessage('failed', '无法加载当前科目的题目，请稍后重试。')
    } finally {
      isLoadQuestion.value = false
    }
    return
  }

  if (userSetting.value.subject < 1) {
    isLoadQuestion.value = false
    return
  }
  const sendParams = {
    random_seed: randomSeed,
    categories: categories.value.join('|'),
    knowledge: knowledge.value.join('|'),
    course: userSetting.value.course,
    subject: userSetting.value.subject,
    type: userSetting.value.type,
    sort_column: userSetting.value.sort_column,
    order: userSetting.value.order,
    ...params,
  }

  try {
    const response: any = await get('/question/practice', {
      ...sendParams,
      type: props.session?.types?.join(',') || sendParams.type,
    })
    if (disposed || sessionOwner !== studyScope()) return
    if (
      sendParams.course !== userSetting.value.course ||
      sendParams.subject !== userSetting.value.subject ||
      sendParams.type !== userSetting.value.type ||
      sendParams.order !== userSetting.value.order ||
      sendParams.sort_column !== userSetting.value.sort_column ||
      sendParams.categories !== categories.value.join('|') ||
      sendParams.knowledge !== knowledge.value.join('|')
    )
      return

    if (response.data.data.questions.length === 0) {
      if (questions.value.length) {
        if (callback) callback()
        return
      }
      questions.value = []
      sequence.value = []
      questionsInfo.value = response.data.data.stat
      nextPid.value = null
      prevPid.value = null
      isLoadQuestion.value = false
      return
    }
    addQuestion(response.data.data.questions)

    sequence.value = response.data.data.sequence
    questionsInfo.value = response.data.data.stat
    nextPid.value = response.data.data.next_pid
    prevPid.value = response.data.data.prev_pid

    if (callback) {
      callback()
    }
  } catch (error) {
    loadFailed.value = true
    if (!disposed)
      notifyStore.addMessage(
        'failed',
        '无法请求题库信息，请检查网络连接后重试。',
      )
  } finally {
    isLoadQuestion.value = false
  }
}

const debouncedGetQuestions = debounce(
  (params?: QuestionPageRequest, callback?: () => void) => {
    getQuestions(params, callback)
  },
  500,
)

const checkRouteParams = async () => {
  const pid = route.params.pid || route.query.pid
  if (pid && typeof pid === 'string') {
    try {
      isDirectQuestionMode.value = true
      isLoadQuestion.value = true

      const response: any = await get(`/question/${encodeURIComponent(pid)}`)

      if (response.data.code === 200 && response.data.data) {
        directQuestion.value = {
          ...response.data.data,
          index: 1,
        }

        resetQuestionComplete()
      } else {
        notifyStore.addMessage('failed', `未找到题目: ${pid}`)
        exitDirectMode()
      }
    } catch (error) {
      console.error('Error loading question by PID:', error)
      notifyStore.addMessage('failed', `加载题目失败: ${error}`)
      exitDirectMode()
    } finally {
      isLoadQuestion.value = false
    }
  } else {
    isDirectQuestionMode.value = false
    directQuestion.value = null
  }
}

const exitDirectMode = () => {
  router.push('/view')
}

const currentQuestion = computed(() => {
  if (isDirectQuestionMode.value && directQuestion.value) {
    return directQuestion.value
  }
  return (
    questions.value.find((question) => question.index === currentId.value) ||
    null
  )
})

const resetQuestionComplete = () => {
  showAnswer.value = true
  userChoice.value = []
}

const prevQuestion = () => {
  toQuestionByIndex(currentId.value - 1)
}
const nextQuestion = () => {
  toQuestionByIndex(currentId.value + 1)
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
  const version = ++navigationVersion
  if (!questions.value.some((question) => question.index === indexNumber))
    await getQuestions({ index: indexNumber })
  if (
    disposed ||
    version !== navigationVersion ||
    !questions.value.some((question) => question.index === indexNumber)
  )
    return
  resetQuestionComplete()
  currentId.value = indexNumber
  isSheetsActive.value = false
}

const debouncedWatchHandler = debounce((newVal, oldVal) => {
  if (disposed || restoringSession) return
  const indices = questions.value.map((q) => q.index)
  minIndex.value = Math.min(...indices)
  maxIndex.value = Math.max(...indices)

  if (maxIndex.value - newVal <= 5 && nextPid.value) {
    if (maxIndex.value < questionsInfo.value.total_questions) {
      debouncedGetQuestions({ next_pid: nextPid.value })
    }
  }

  if (newVal - minIndex.value > 20) {
    questions.value = questions.value.filter((q) => q.index >= newVal - 20)
  }

  if (newVal - minIndex.value < 5 && prevPid.value) {
    if (minIndex.value > 1) {
      debouncedGetQuestions({ prev_pid: prevPid.value })
    }
  }
}, 750)

watch(currentId, async (newVal, oldVal) => {
  if (!sequence.value || !sequence.value[newVal - 1]) {
    return
  }

  const progressData = (await userStore.getAllProgress()) || []

  doneStatus.value =
    progressData.length > 0 ? progressData.map((progress) => progress.pid) : []

  debouncedWatchHandler(newVal, oldVal)
})

const addChoice = (id: number, type?: string, subOptionId?: number) => {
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

const updatingBookmark = new Set<string>()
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

const showQuestionAnswer = () => {
  showAnswer.value = !showAnswer.value
}

const handleKeydown = (event: KeyboardEvent) => {
  if (
    disposed ||
    event.isComposing ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return
  if (
    (event.target as HTMLElement)?.closest(
      'input, textarea, select, [role=combobox], [role=dialog], [contenteditable=true]',
    )
  )
    return
  if (renderMode.value === 'single') {
    const cardStore = useCardStore()
    if (!cardStore.isViewContainerOn() && !cardStore.showQrScanner) {
      const question = currentQuestion.value
      if (
        !event.repeat &&
        /^[1-5]$/.test(event.key) &&
        question &&
        [0, 1, 2].includes(question.type)
      ) {
        const option = question.options?.[Number(event.key) - 1]
        if (option && (question.type !== 2 || Number(event.key) <= 2)) {
          event.preventDefault()
          addChoice(option.id)
        }
        return
      }
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault()
          prevQuestion()
          break
        case 'ArrowRight':
          event.preventDefault()
          nextQuestion()
          break
        default:
          break
      }
    }
  }
}

const updateQuestionDetail = () => {
  showQuestionDetail.value = !showQuestionDetail.value
}

watch(
  [currentQuestion, studyRecordVersion],
  async ([newQuestion]) => {
    const owner = studyScope()
    const revision = studyRecordVersion.value
    try {
      const [progress, stars, attempts] = await Promise.all([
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
      history.value = attempts
      doneStatus.value = progress.map((item) => item.pid)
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

const modeLoadDoneStatus = async (newVal: string = renderMode.value) => {
  const progressData = await userStore.getAllProgress()
  doneStatus.value = progressData.map((progress) => progress.pid)
}

watch(renderMode, async (newVal) => {
  modeLoadDoneStatus(newVal)
  await nextTick()
  scrollToCurrentQuestion()
})

function scrollToCurrentQuestion() {
  const container = listContainer.value
  const item = container?.querySelector<HTMLElement>(
    `[data-index="${currentId.value}"]`,
  )
  if (container && item) container.scrollTop = item.offsetTop
}

const handleListScroll = (event: any) => {
  const container = event.target as HTMLElement
  const top = container.getBoundingClientRect().top
  const visible = Array.from(
    container.querySelectorAll<HTMLElement>('.question-render-question'),
  ).find((element) => element.getBoundingClientRect().bottom > top + 24)
  const position = Number(visible?.dataset.index)
  const question = questions.value.find((item) => item.index === position)
  if (question && !restoringSession) {
    recordPosition({ pid: question.pid, index: question.index }, false)
    debouncedSaveViewRecord()
  }
  const scrollTop = container.scrollTop
  const containerHeight = container.clientHeight
  const contentHeight = container.scrollHeight

  if (scrollTop + containerHeight >= contentHeight - 10) {
    loadMoreQuestions()
  }

  if (scrollTop <= 10 && prevPid.value) {
    loadPreviousQuestions()
  }
}

const loadMoreQuestions = (): void => {
  if (nextPid.value) {
    debouncedGetQuestions({ next_pid: nextPid.value }, () => {
      if (questions.value.length > 50) {
        questions.value.splice(0, questions.value.length - 50)
      }
    })
  }
}

const loadPreviousQuestions = (): void => {
  if (prevPid.value) {
    debouncedGetQuestions({ prev_pid: prevPid.value })
  }
}

const isQuestionDoneProgress = (pid: string): Boolean => {
  return doneStatus.value.includes(pid)
}

watch(
  () => route.path,
  async () => {
    await checkRouteParams()
  },
  { immediate: true },
)

let restoringSession = true
function saveViewRecord() {
  if (
    !viewRecord ||
    isDirectQuestionMode.value ||
    restoringSession ||
    loadFailed.value ||
    !sequence.value.length ||
    sessionOwner !== studyScope() ||
    viewRecord.revision !== readingWriteVersion(sessionOwner)
  )
    return
  const now = Date.now()
  if (!document.hidden) viewRecord.elapsed += now - recordTick
  recordTick = now
  viewRecord.updatedAt = now
  const pos =
    lastRecordedPosition ||
    (currentQuestion.value
      ? { pid: currentQuestion.value.pid, index: currentQuestion.value.index }
      : null)
  if (pos) {
    viewedPidSet.add(pos.pid)
    viewRecord.index = pos.index
    viewRecord.config = {
      ...viewRecord.config,
      seed: randomSeed,
      pid: pos.pid,
      index: pos.index,
    }
  }
  viewRecord.totalQuestions =
    questionsInfo.value.total_questions || sequence.value.length
  viewRecord.viewedPids = [...viewedPidSet]
  saveViewSession(viewRecord)
}
const debouncedSaveViewRecord = debounce(() => {
  if (!disposed) saveViewRecord()
}, 400)
function recordPosition(
  pos: { pid: string; index: number },
  saveImmediately = true,
) {
  lastRecordedPosition = pos
  viewedPidSet.add(pos.pid)
  emit('position', pos)
  if (saveImmediately) saveViewRecord()
}
function leaveSession() {
  if (isDirectQuestionMode.value) {
    exitDirectMode()
    return
  }
  saveViewRecord()
  emit('back')
}
const loadSession = async () => {
  restoringSession = true
  const saved = props.session
  await getQuestions()
  if (disposed) return
  const savedIndex = saved?.pid ? sequence.value.indexOf(saved.pid) : -1
  const fallbackIndex = sequence.value.length
    ? Math.min(Math.max(1, saved?.index || 1), sequence.value.length)
    : 1
  const target = savedIndex >= 0 ? savedIndex + 1 : fallbackIndex
  if (target > 0 && target !== 1) {
    if (!questions.value.some((question) => question.index === target))
      await getQuestions({ index: target })
    currentId.value = target
  } else currentId.value = 1
  restoringSession = false
  recordTick = Date.now()
  await nextTick()
  scrollToCurrentQuestion()
  const question = currentQuestion.value
  if (question && !disposed)
    recordPosition({ pid: question.pid, index: question.index }, true)
}
watch(
  () => currentQuestion.value?.pid,
  () => {
    const question = currentQuestion.value
    if (question && !disposed && !restoringSession)
      recordPosition({ pid: question.pid, index: question.index }, true)
  },
  { flush: 'post' },
)

let recordTimer: ReturnType<typeof setInterval> | undefined
function finishRecord() {
  saveViewRecord()
}
function recordVisibility() {
  saveViewRecord()
  recordTick = Date.now()
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('pagehide', finishRecord)
  document.addEventListener('visibilitychange', recordVisibility)
  recordTimer = setInterval(() => {
    if (viewRecord && sequence.value.length) saveViewRecord()
  }, 5000)
  await checkRouteParams()

  if (!isDirectQuestionMode.value) {
    await loadSession()
  }

  modeLoadDoneStatus()
})

onBeforeUnmount(() => {
  if (recordTimer) clearInterval(recordTimer)
  window.removeEventListener('pagehide', finishRecord)
  document.removeEventListener('visibilitychange', recordVisibility)
  saveViewRecord()
  disposed = true
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div
    class="question-render-wrapper"
    :class="{ loading: isLoadQuestion && questions.length <= 0 }"
  >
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
            @click="leaveSession"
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
      class="question-single-mode question-mode"
      v-else-if="renderMode === 'single' || isDirectQuestionMode"
    >
      <div
        class="question-render-info"
        v-if="(!isLoadQuestion || questions.length > 0) && currentQuestion"
      >
        <QuestionNavigation
          :index="currentQuestion?.index ?? 1"
          :total="questionsInfo.total_questions"
          :busy="isLoadQuestion"
          :direct="isDirectQuestionMode"
          @back="leaveSession"
          @navigate="toQuestionByIndex"
        />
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
          v-if="!isDirectQuestionMode"
        >
          <div class="question-render-info__title">答题卡</div>
          <div class="question-render-info__wrapper">
            <div
              class="question-render-info__sheet"
              v-for="n in questionsInfo?.total_questions"
              :key="n"
              :ref="(el) => (questionRefs[n - 1] = el as HTMLElement)"
              :class="{
                current: currentId === n,
                done: answerResults[sequence[n - 1]] === true,
                wrong: answerResults[sequence[n - 1]] === false,
              }"
              @click="toQuestionByIndex(n)"
              :pid="sequence[n - 1]"
            >
              {{ n }}
            </div>
          </div>
        </div>
      </div>
      <div class="question-render-questions">
        <div
          class="question-render-question"
          v-if="(!isLoadQuestion || questions.length > 0) && currentQuestion"
        >
          <div
            class="question-loading-near"
            v-if="isLoadQuestion && questions.length > 0"
          >
            {{ minIndex }} ~ {{ maxIndex
            }}<span class="material-icons">autorenew</span>
          </div>
          <ReadingLayout
            :pid="currentQuestion.pid"
            :content="currentQuestion.content"
            v-slot="{ stem }"
          >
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
            <QuestionContent class="question-content" :html="stem" />
            <div
              v-if="
                currentQuestion &&
                (currentQuestion.type === 10 || currentQuestion.type === 11)
              "
              class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-4 py-3 text-sm text-(--color-base--subtle)"
            >
              <span>
                该题为在线{{
                  currentQuestion.type === 10
                    ? ' Python 编程题'
                    : ' MySQL 数据库题'
                }}，参考答案与隐藏测试点暂不公开，请前往练习页编写代码并运行样例。
              </span>
              <UButton
                size="sm"
                color="primary"
                variant="solid"
                icon="i-lucide-code"
                @click="
                  router.push({
                    path: '/practice',
                    query: {
                      course: String(currentQuestion.course),
                      subject: String(currentQuestion.subject),
                      type: String(currentQuestion.type),
                      pid: currentQuestion.pid,
                    },
                  })
                "
              >
                前往在线练习
              </UButton>
            </div>
            <div
              class="question-options"
              v-else-if="currentQuestion && currentQuestion.options"
            >
              <div
                class="question-option"
                v-for="option in currentQuestion?.options"
                :key="option.id"
                :class="{
                  selected:
                    Array.isArray(userChoice) &&
                    userChoice.flat().includes(option.id.toString()),
                  answer:
                    showAnswer &&
                    currentQuestion.answer.includes(option.id.toString()),
                  error:
                    showAnswer &&
                    !currentQuestion.answer.includes(option.id.toString()) &&
                    Array.isArray(userChoice) &&
                    userChoice.flat().includes(option.id.toString()),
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
                  :class="{
                    selected:
                      Array.isArray(userChoice[index]) &&
                      userChoice[index].includes(option.id.toString()),
                    answer:
                      showAnswer &&
                      currentQuestion.answer[index].includes(
                        option.id.toString(),
                      ),
                    error:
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
              v-if="showAnswer"
              :question="currentQuestion"
            />
          </ReadingLayout>
        </div>
        <div class="question-render-loading" v-else>
          <span class="material-icons">autorenew</span>
        </div>
      </div>
    </div>
    <div class="question-list-mode question-mode" v-else>
      <div class="question-render-info">
        <UButton
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          size="md"
          class="size-9 justify-center p-1.5"
          :ui="{ leadingIcon: 'size-6' }"
          aria-label="返回选择科目"
          title="返回选择科目"
          @click="leaveSession"
        />
        <span class="text-xs text-(--color-base--subtle)"
          >共 {{ questionsInfo.total_questions }} 题</span
        >
      </div>
      <div
        class="question-render-questions"
        ref="listContainer"
        v-if="!isLoadQuestion || questions.length > 0"
        @scroll="handleListScroll"
      >
        <div
          class="question-render-question"
          v-for="question in questions"
          :data-index="question.index"
          :key="question.index"
        >
          <div class="question-info">
            <div class="question-progress material-icons">
              {{
                isQuestionDoneProgress(question.pid)
                  ? 'check_circle'
                  : 'check_circle_outline'
              }}
            </div>
            <div class="question-index">{{ question.index }}</div>
            <div class="question-pid">
              {{ question.pid }}
              <span
                v-if="question.difficulty"
                class="text-(--color-primary)"
                :title="`难度 ${question.difficulty} / 5（参考估算）`"
                >{{ '★'.repeat(question.difficulty)
                }}{{ '☆'.repeat(5 - question.difficulty) }}</span
              >
            </div>
            <div class="question-type">
              {{ renderQuestionType(question.type) }}
            </div>
          </div>
          <p
            v-if="question.category"
            class="mb-2 text-sm text-(--color-base--subtle)"
          >
            {{ question.category }}
          </p>
          <WrongQuestionSources v-if="wrongOnly" :pid="question.pid" />
          <ReadingLayout
            inline
            :pid="question.pid"
            :content="question.content"
            v-slot="{ stem }"
          >
            <QuestionContent class="question-content" :html="stem" />
            <div
              v-if="question.type === 10 || question.type === 11"
              class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-4 py-3 text-sm text-(--color-base--subtle)"
            >
              <span>
                该题为在线{{
                  question.type === 10 ? ' Python 编程题' : ' MySQL 数据库题'
                }}，参考答案与隐藏测试点暂不公开。
              </span>
              <UButton
                size="sm"
                color="primary"
                variant="solid"
                icon="i-lucide-code"
                @click="
                  router.push({
                    path: '/practice',
                    query: {
                      course: String(question.course),
                      subject: String(question.subject),
                      type: String(question.type),
                      pid: question.pid,
                    },
                  })
                "
              >
                前往在线练习
              </UButton>
            </div>
            <div class="question-options" v-else-if="question.options">
              <div
                class="question-option"
                v-for="option in question.options"
                :key="option.id"
                :class="{
                  selected:
                    Array.isArray(userChoice) &&
                    userChoice.flat().includes(option.id.toString()),
                  answer:
                    showAnswer &&
                    question.answer.includes(option.id.toString()),
                  error:
                    showAnswer &&
                    !question.answer.includes(option.id.toString()) &&
                    Array.isArray(userChoice) &&
                    userChoice.flat().includes(option.id.toString()),
                }"
              >
                <div class="question-option-number">
                  {{
                    question.type !== 2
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

            <div class="question-sub-options" v-else>
              <div
                class="question-sub-option"
                v-for="(sub_option, index) in question.sub_options"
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
                  :class="{
                    selected:
                      Array.isArray(userChoice[index]) &&
                      userChoice[index].includes(option.id.toString()),
                    answer:
                      showAnswer &&
                      question.answer[index].includes(option.id.toString()),
                    error:
                      !question.answer[index].includes(option.id.toString()) &&
                      userChoice[index] &&
                      userChoice[index].includes(option.id.toString()),
                  }"
                >
                  <div class="question-option-number">
                    {{
                      question.type !== 2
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
            <QuestionExplanation v-if="showAnswer" :question="question" />
          </ReadingLayout>
        </div>
      </div>
      <div class="question-render-loading" v-else>
        <span class="material-icons">autorenew</span>
      </div>
    </div>
    <div class="question-render-tools">
      <div
        class="question-answer"
        v-if="!isArrayEmpty(userChoice) && currentQuestion"
      >
        <div class="question-answer-infos">
          <div
            class="question-answer-user question-answer-info"
            v-if="showAnswer"
          >
            <div
              class="question-answer-user__label question-answer-info__label"
            >
              你的答案
            </div>
            <div
              class="question-answer-user__answer question-answer-info__answer"
              :class="{ error: !isAnswerCorrect }"
              v-if="currentQuestion && currentQuestion.options"
            >
              {{
                renderAnswerNumber(
                  currentQuestion?.type,
                  userChoice,
                  currentQuestion?.options || [],
                )
              }}
            </div>
            <div
              class="question-answer-user__answer question-answer-info__answer"
              :class="{ error: !isAnswerCorrect }"
              v-else
            >
              {{
                renderAnswerNumber(
                  currentQuestion?.type,
                  userChoice,
                  [],
                  currentQuestion?.sub_options || [],
                )
              }}
            </div>
          </div>
          <div
            class="question-answer-system question-answer-info"
            v-if="showAnswer"
          >
            <div
              class="question-answer-system__label question-answer-info__label"
            >
              正确答案
            </div>
            <div
              class="question-answer-system__answer question-answer-info__answer"
              v-if="currentQuestion && currentQuestion.options"
            >
              {{
                renderAnswerNumber(
                  currentQuestion?.type,
                  currentQuestion?.answer || [],
                  currentQuestion?.options || [],
                )
              }}
            </div>
            <div
              class="question-answer-system__answer question-answer-info__answer"
              v-else
            >
              {{
                renderAnswerNumber(
                  currentQuestion?.type,
                  currentQuestion?.answer || [],
                  [],
                  currentQuestion?.sub_options || [],
                )
              }}
            </div>
          </div>
        </div>
      </div>
      <div class="question-render-tools__buttons">
        <FontSizeControl />
        <QuestionShareButton
          v-if="renderMode === 'single' || isDirectQuestionMode"
          :question="currentQuestion"
          :choice="showAnswer ? userChoice : undefined"
        />
        <div
          class="question-render-tools__button non-clickable material-icons"
          v-if="renderMode === 'single'"
          content="做没做过这题"
          v-tippy="{ appendTo: 'parent' }"
        >
          {{ isDone ? 'check_circle' : 'check_circle_outline' }}
        </div>
        <div
          class="question-render-tools__button material-icons"
          :class="{ active: isMark }"
          v-if="renderMode === 'single'"
          @click="updateBookmark"
          :content="isMark ? '取消收藏' : '收藏'"
          v-tippy="{ appendTo: 'parent', touch: false }"
        >
          {{ isMark ? 'bookmark' : 'bookmark_border' }}
        </div>
        <RemoveWrongButton
          v-if="wrongOnly && renderMode === 'single'"
          :pid="currentQuestion?.pid"
        />
        <div
          class="question-render-tools__button material-icons"
          @click="showQuestionAnswer"
          content="显示答案"
          v-tippy="{ appendTo: 'parent', touch: false }"
        >
          {{ showAnswer ? 'circle' : 'block' }}
        </div>
        <div
          class="question-render-tools__button material-icons"
          v-if="renderMode === 'single'"
          @click="updateQuestionDetail"
          content="题目信息"
          v-tippy="{ appendTo: 'parent' }"
        >
          more_vert
        </div>
        <div class="question-render-tools__switch" v-if="!isDirectQuestionMode">
          <div
            class="material-icons-round single-mode"
            :class="{ 'current-mode': renderMode === 'single' }"
            @click="changeRenderMode('single')"
          >
            space_dashboard
          </div>
          <div
            class="material-icons-round list-mode"
            :class="{ 'current-mode': renderMode === 'list' }"
            @click="changeRenderMode('list')"
          >
            line_style
          </div>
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
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/media_screen.scss' as screen;
@use '@/assets/styles/reset_question.scss' as reset;
@use '@/assets/styles/question_layout.scss' as layout;

.question-render-wrapper {
  --page-container-practice-margin-vertical: 30px;
  --page-container-practice-margin-horizon: 50px;
  --page-container-practice-answer-height: 100px;
  display: flex;
  flex-direction: column;
  padding: 0;
  height: 100%;

  @keyframes loading {
    from {
      transform: rotate(0deg);
    }

    to {
      transform: rotate(360deg);
    }
  }

  .question-render-info {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
    padding: 5px 15px;
    margin: 0 20px;
    border-bottom: 1px solid var(--border-color-base);
    position: relative;
    transition: 250ms ease;

    @include screen.media-screen(phone) {
      flex-wrap: wrap;
      row-gap: 6px;
    }

    .question-render-info__subject,
    .question-render-info__id {
      display: flex;
      align-items: center;
      color: var(--color-surface-4);
      flex-basis: 25%;

      @include screen.media-screen(phone) {
        justify-content: center !important;
        flex: 0 0 50%;
      }
    }

    .question-render-info__status {
      display: flex;
      justify-content: center;
      align-items: center;
      color: var(--color-base--emphasized);
      font-size: 16px;

      @include screen.media-screen(phone) {
        font-size: 18px;
        flex: 1 0 100%;
        order: -1;
      }

      .question-render-info__current {
        width: 5.5rem;
        text-align: center;
        margin: 0 2rem;
      }

      .question-render-info__direction {
        border-radius: 50%;
        user-select: none;
        transition: 200ms ease;

        .material-icons {
          display: block;
        }

        &:hover {
          background: var(--border-color-base);
        }

        &:active {
          transform: scale(0.9);
          transition-duration: 80ms;
        }
      }
    }

    .question-render-info__id {
      justify-content: flex-end;
      user-select: none;
      cursor: pointer;
    }

    .question-render-info__sheets {
      --page-practice-sheet-height: 250px;
      --page-practice-sheet-title-height: 20px;
      height: 0;
      padding: 0;
      opacity: 0;
      pointer-events: none;
      user-select: none;
      border: 1px solid var(--border-color-base);
      border-radius: 12px;
      background: var(--background-color-overlay--lighter);
      backdrop-filter: blur(16px);
      box-shadow: 0 1px 4px var(--border-color-base);
      position: absolute;
      top: 100%;
      right: 0;
      z-index: 101;
      overflow: hidden;
      transition: var(--transition-hover);

      &.active {
        height: var(--page-practice-sheet-height);
        padding: 6px;
        opacity: 1;
        pointer-events: all;
        user-select: auto;
        overflow-y: auto;
      }

      .question-render-info__title {
        color: var(--color-surface-4);
        font-size: 12px;
        padding: 0.25rem;
        padding-bottom: 0.5rem;
      }

      .question-render-info__wrapper {
        display: grid;
        grid-gap: 0.25rem;
        grid-template-columns: repeat(5, 1fr);

        .question-render-info__sheet {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 6px;
          background: var(--background-color-primary--active);
          border-radius: 8px;
          cursor: pointer;
          transition: 150ms ease;

          &:hover {
            color: var(--color-surface-0);
            background: var(--color-primary);
          }

          &.done {
            color: var(--color-surface-0);
            font-weight: 600;
            background: var(--success-color);

            &:hover {
              background: var(--color-base--subtle);
            }
          }

          &.wrong {
            color: var(--color-surface-0);
            font-weight: 600;
            background: var(--failed-color);
          }

          &.current {
            color: var(--color-surface-0);
            font-weight: 600;
            background: var(--color-primary);

            &:hover {
              background: var(--color-base--subtle);
            }
          }

          &:active {
            transform: scale(0.99);
          }
        }
      }
    }

    .direct-mode-bar {
      display: flex;
      justify-content: center;
      width: 100%;
      color: var(--color-base--subtle);

      .direct-mode-info {
        display: flex;
        gap: 4px;
        align-items: center;
        font-weight: 500;
      }

      .material-icons {
        color: var(--color-base--subtle);
        font-size: 1.0625rem;
      }
    }
  }

  .question-render-questions {
    font-size: var(--study-font-size, 16px);
    min-height: 0;
    flex: 1;
    height: 100%;
    position: relative;
    overflow-y: auto;

    .question-loading-near {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 14px;
      position: absolute;
      top: 6px;
      right: 20px;
      user-select: none;

      .material-icons {
        font-size: 20px;
        animation: loading 500ms ease-in-out infinite;
      }
    }

    @include reset.reset-styles;

    .question-render-question {
      height: 100%;
      padding: var(--page-container-practice-margin-vertical)
        var(--page-container-practice-margin-horizon);
      padding-bottom: calc(var(--page-container-practice-answer-height) + 10px);
      overflow-y: auto;

      .question-type {
        color: var(--color-surface-0);
        font-size: 12px;
        width: fit-content;
        margin-bottom: 0.75rem;
        padding: 3px 9px;
        border-radius: 12px;
        background: var(--color-primary);
      }

      .question-content {
        margin-bottom: 1rem;
      }

      .question-options,
      .question-sub-options {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;

        &.question-sub-options {
          gap: 0.75rem;

          .question-sub-option {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            padding-top: 0.75rem;
            border-top: 1px solid var(--border-color-base);
          }
        }

        .question-option {
          display: flex;
          align-items: baseline;
          padding: 6px 8px;
          background: var(--color-surface-2);
          border-radius: 8px;
          transition: 150ms ease;
          transition-duration: 0ms;
          cursor: pointer;
          user-select: none;

          .question-option-number {
            font-weight: 600;
            padding: 0 6px;
            margin-right: 6px;
          }

          .question-option-content {
            display: flex;
            flex-wrap: wrap;
          }

          @media screen and (hover: hover) {
            &:hover {
              background: var(--color-surface-3);
              transition-duration: 150ms;
            }
          }

          &:active {
            transform: scale(0.99);
            transition-duration: 80ms;
          }

          &.selected {
            background: var(--background-color-primary--active);
            transition-duration: 150ms;
          }

          &.error {
            color: var(--color-surface-0);
            background: var(--failed-color);
            transition-duration: 150ms;
          }

          &.answer {
            color: var(--color-surface-0);
            background: var(--success-color);
            transition-duration: 150ms;
          }
        }
      }
    }
  }

  .question-render-loading {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;

    .material-icons {
      font-size: 48px;
      animation: loading 500ms ease-in-out infinite;
      user-select: none;
    }
  }

  .question-mode {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    height: 100%;
    overflow-y: hidden;

    &.question-list-mode {
      .question-render-questions .question-render-question {
        height: auto;
        padding-bottom: 3rem;
        overflow-y: unset;

        .question-info {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 0.5rem;

          .question-progress {
            color: var(--color-primary);
            font-size: 20px;
            margin-right: 0.5rem;
          }

          .question-index {
            font-size: 14px;
            font-weight: 600;
          }

          .question-pid,
          .question-type {
            color: var(--color-base--subtle);
            font-size: 12px;
            border: 1px solid var(--border-color-base--darker);
            border-radius: 12px;
            padding: 2px 6px;
            margin-bottom: 0;
            background: transparent;
          }
        }
      }
    }
  }

  .question-render-tools {
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 15px;
    background: var(--border-color-base--lighter);
    position: relative;
    transition: 250ms ease;

    @include screen.media-screen(phone) {
      flex-direction: column;
      gap: 0.75rem;
    }

    .question-answer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: var(--page-container-practice-answer-height);
      padding: 0.5rem var(--page-container-practice-margin-horizon);
      background: linear-gradient(
        180deg,
        transparent -15%,
        var(--color-surface-0) 75%
      );
      backdrop-filter: blur(8px);
      position: absolute;
      bottom: 100%;
      left: 0;
      right: 0;

      @include screen.media-screen(phone) {
        flex-wrap: wrap;
        padding: 0.25rem 1rem;
      }

      .question-answer-infos {
        display: flex;
        gap: 0.5rem;

        .question-answer-info {
          display: flex;
          flex-direction: column;

          .question-answer-info__label {
            color: var(--color-base--subtle);
            font-size: 14px;
            line-height: 1;
          }

          .question-answer-info__answer {
            font-size: 36px;
            font-weight: 600;

            &.question-answer-system__answer {
              color: var(--success-color);
            }

            &.question-answer-user__answer {
              color: var(--success-color);

              &.error {
                color: var(--failed-color);
              }
            }
          }
        }
      }

      :deep(.exit-direct-mode-btn) {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 14px;
        box-shadow: 0 2px 8px var(--border-color-base);
        margin: 0 2rem;
        margin-bottom: auto;
        padding: 6px 16px;

        @include screen.media-screen(phone) {
          margin: 0;
        }

        &:hover {
          filter: brightness(1.05);
        }
      }
    }

    .question-render-tools__options {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.25rem;

      .exit-direct-mode-btn {
        transition: 250ms;

        &:hover {
          filter: brightness(1.05);
        }
      }

      .question-render-tools__option {
        &:hover {
          background: var(--border-color-base);
        }
      }
    }

    .question-render-tools__buttons {
      display: flex;
      align-items: center;

      .question-render-tools__switch {
        display: flex;
        align-items: center;
        padding: 4px 8px;
        margin-left: 0.5rem;
        border: 1px solid var(--border-color-base--darker);
        border-radius: 16px;

        .material-icons-round {
          color: var(--color-surface-4);
          border-radius: 50%;
          transition: 300ms ease;
          transform: scale(0.8);
          user-select: none;
          cursor: pointer;

          &:hover {
            color: var(--color-base--subtle);
          }

          &.current-mode {
            color: var(--color-base--subtle);
            transform: scale(1);

            &:hover {
              color: var(--color-base--emphasized);
            }
          }
        }
      }

      .question-render-tools__button {
        color: var(--color-base--subtle);
        padding: 4px;
        border-radius: 50%;
        cursor: pointer;
        touch-action: manipulation;
        transition: 150ms ease;
        user-select: none;

        &.active {
          color: var(--color-primary);
        }

        &:hover {
          background: var(--border-color-base);
        }

        &:active {
          transform: scale(0.8);
          transition-duration: 80ms;
        }

        &.non-clickable {
          color: var(--color-surface-4);
        }
      }

      .question-render-tools__value {
        color: var(--color-surface-4);
        font-size: 14px;
        font-weight: 500;
        margin-right: 1rem;
      }
    }

    .question-tools-info {
      opacity: 0;
      pointer-events: none;
      user-select: none;
      display: flex;
      gap: 1.75rem;
      align-items: center;
      padding: 15px;
      border: 1px solid var(--border-color-base);
      border-radius: 12px;
      background: var(--background-color-overlay--lighter);
      backdrop-filter: blur(16px);
      box-shadow: 0 -1px 4px var(--border-color-base);
      position: absolute;
      bottom: 100%;
      right: 15px;
      z-index: 101;
      overflow: hidden;
      transition: var(--transition-hover);

      @include screen.media-screen(phone) {
        flex-direction: column;
        align-items: flex-start;
      }

      &.active {
        opacity: 1;
        pointer-events: all;
        user-select: auto;
      }

      .question-tools-info__pid {
        .question-tools-info__value {
          color: var(--color-base);
          font-size: 24px;
          margin-bottom: 0;
        }

        .question-tools-info__label {
          font-size: 12px;
        }

        .question-tools-info__tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          margin: 8px 0;

          .question-tools-info__tag {
            color: var(--color-surface-0);
            font-size: 10px;
            padding: 2px 4px;
            background: var(--color-primary);
            border-radius: 8px;
          }
        }

        .question-tools-info__status {
          .active,
          .inactive {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            color: var(--color-base--emphasized);
            font-size: 12px;
            font-weight: 600;
          }

          .material-icons {
            font-size: 16px;
            font-weight: 600;
          }

          .active .material-icons {
            color: var(--success-color);
          }

          .inactive .material-icons {
            color: var(--failed-color);
          }
        }
      }

      .question-tools-info__value {
        color: var(--color-base--subtle);
        font-size: 14px;
        font-weight: 500;
        margin-bottom: 2px;
      }

      .question-tools-info__label {
        color: var(--color-surface-4);
        font-size: 10px;
      }

      .question-tools-info__list {
        display: grid;
        grid-auto-flow: column;
        grid-template-rows: repeat(3, 1fr);
        grid-gap: 0.5rem;
      }
    }
  }

  &.loading {
    .question-render-info,
    .question-render-tools {
      opacity: 0.5;
      filter: grayscale(1);
      pointer-events: none;
    }
  }
  @include layout.compact-layout;
}
</style>
