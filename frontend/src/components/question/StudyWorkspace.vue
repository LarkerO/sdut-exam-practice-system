<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuestionStore } from '@/stores/question'
import { useUserStore, type StarItem } from '@/stores/user'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import {
  getPracticeSessions,
  newPracticeSession,
  PTA_V2611_MOCK_BLUEPRINT,
  type PracticeSession,
} from '@/services/practice-sessions'
import { createEventId } from '@/utils/uuid'
import {
  readingConfigKey,
  readReadingSession,
  readSubjectReadingSession,
  saveReadingSession,
  type ReadingConfig,
  type ReadingSession,
} from '@/services/reading-session'
import {
  chosenReadingTypes,
  formatReadingConfigSummary,
  getViewSessions,
  viewSessionVersion,
  type ViewSession,
} from '@/services/view-sessions'
import QuestionTags from './QuestionTags.vue'
import StudySubjectPicker from './StudySubjectPicker.vue'
import QuestionPageLoading from './QuestionPageLoading.vue'
const QuestionRender = defineAsyncComponent({
  loader: () => import('./QuestionRender.vue'),
  loadingComponent: QuestionPageLoading,
  errorComponent: QuestionPageLoading,
  delay: 0,
})
const QuestionView = defineAsyncComponent({
  loader: () => import('./QuestionView.vue'),
  loadingComponent: QuestionPageLoading,
  errorComponent: QuestionPageLoading,
  delay: 0,
})

const practiceMode = ref<'instant' | 'mock'>('instant')
const mock = ref<PracticeSession | null>(null)
const resumed = ref<PracticeSession | null>(null)
const resumedView = ref<ViewSession | null>(null)
let startVersion = 0
function closeActive() {
  startVersion++
  active.value = null
  resumed.value = null
  resumedView.value = null
}
function closeMock() {
  startVersion++
  mock.value = null
  reviewing.value = false
}
const props = defineProps<{ mode: 'practice' | 'view'; favorites?: boolean }>()
const storageMode = computed(() => (props.favorites ? 'favorites' : props.mode))
const route = useRoute()
const store = useQuestionStore()
const userStore = useUserStore()
const favoriteItems = ref<StarItem[]>([])
let favoriteVersion = 0
async function loadFavorites() {
  if (!props.favorites) return
  const request = ++favoriteVersion
  const scope = studyScope()
  try {
    const items = await userStore.getFolderContent('favorite')
    if (request === favoriteVersion && scope === studyScope())
      favoriteItems.value = items
  } catch {
    if (request === favoriteVersion) favoriteItems.value = []
  }
}
if (props.favorites) {
  watch(studyRecordVersion, () => void loadFavorites(), { immediate: true })
}
const favoriteSubjectItems = (course: number, subject: number) =>
  favoriteItems.value.filter(
    (item) => item.course === course && item.subject === subject,
  )
const selected = ref<ReadingConfig | null>(null)
function onFolderCleared(item: { course: number; subject: number }) {
  if (
    props.favorites &&
    selected.value?.course === item.course &&
    selected.value.subject === item.subject
  ) {
    selectionVersion++
    selected.value = null
  }
}
const active = ref<ReadingSession | null>(null)
const expanded = ref(false)
const reviewing = ref(false)
const recentSessions = ref<
  Partial<Record<PracticeSession['mode'], PracticeSession>>
>({})
const lastSession = computed(() => recentSessions.value[practiceMode.value])
const lastViewSession = ref<ViewSession | null>(null)
watch(
  [expanded, selected, active, mock, studyRecordVersion, viewSessionVersion],
  async (_, __, onCleanup) => {
    recentSessions.value = {}
    lastViewSession.value = null
    if (
      !expanded.value ||
      props.favorites ||
      !selected.value ||
      active.value ||
      mock.value
    )
      return
    if (props.mode === 'view') {
      const targetCourse = selected.value.course
      const targetSubject = selected.value.subject
      lastViewSession.value =
        getViewSessions().find(
          (item) =>
            !item.config.favorite_only &&
            item.config.course === targetCourse &&
            item.config.subject === targetSubject,
        ) ?? null
      return
    }
    let cancelled = false
    onCleanup(() => {
      cancelled = true
    })
    const scope = studyScope()
    const sessions = await getPracticeSessions().catch(() => [])
    if (cancelled || scope !== studyScope()) return
    const recent: Partial<Record<PracticeSession['mode'], PracticeSession>> = {}
    for (const item of sessions) {
      if (
        !item.submittedAt &&
        !item.config.favorite_only &&
        item.config.course === selected.value.course &&
        item.config.subject === selected.value.subject
      ) {
        recent[item.mode] ??= item
        if (recent.instant && recent.mock) break
      }
    }
    recentSessions.value = recent
  },
)
function openLast(session: PracticeSession, review: boolean) {
  startVersion++
  reviewing.value = review
  if (review || session.mode === 'mock') mock.value = session
  else {
    resumed.value = session
    active.value = session.config
    saveReadingSession(storageMode.value, session.config)
  }
}
function reviewPractice(session: PracticeSession) {
  closeActive()
  openLast(session, true)
}
function openLastView(session: ViewSession) {
  startVersion++
  reviewing.value = false
  resumedView.value = session
  active.value = session.config
  saveReadingSession(storageMode.value, session.config)
}
function collapse() {
  startVersion++
  expanded.value = false
}
const favoriteActivity = ref<'practice' | 'view'>('view')
const owner = ref(studyScope())
const direct = computed(
  () =>
    props.mode === 'view' &&
    (typeof route.params.pid === 'string' ||
      typeof route.query.pid === 'string'),
)
const groups = computed(() =>
  [
    { title: '通识课', course: 1, lessons: store.questionInfo.cultural_lesson },
    {
      title: '专业课',
      course: 2,
      lessons: store.questionInfo.profession_lesson,
    },
  ].map((group) =>
    props.favorites
      ? {
          ...group,
          lessons: group.lessons.map((lesson) => {
            const count = favoriteSubjectItems(
              group.course,
              lesson.subject,
            ).length
            return { ...lesson, count, disabled: !count }
          }),
        }
      : group,
  ),
)
const types = computed(() => {
  const lesson = groups.value
    .find((group) => group.course === selected.value?.course)
    ?.lessons.find((item) => item.subject === selected.value?.subject)
  return [
    { label: '全部题型', value: -1 },
    ...[0, 1, 2, 3, 4, 8, 10, 11]
      .filter(
        (type) =>
          !lesson ||
          lesson.question_types.some(
            (item) => item.type === type && item.count > 0,
          ),
      )
      .map((type) => ({
        label: store.renderQuestionType(type) || '',
        value: type,
      })),
  ]
})
const modes = [
  { label: '即时反馈', value: 'instant' },
  { label: '模拟测试', value: 'mock' },
]
const orders = [
  { label: '正序', value: 'asc' },
  { label: '倒序', value: 'desc' },
  { label: '乱序', value: 'random' },
]
const isFixedPtaMock = computed(
  () =>
    props.mode === 'practice' &&
    practiceMode.value === 'mock' &&
    !props.favorites &&
    selected.value?.course === PTA_V2611_MOCK_BLUEPRINT.course &&
    selected.value?.subject === PTA_V2611_MOCK_BLUEPRINT.subject,
)
const subjectName = computed(
  () =>
    groups.value
      .find((group) => group.course === selected.value?.course)
      ?.lessons.find((lesson) => lesson.subject === selected.value?.subject)
      ?.name,
)
const canResume = computed(() => {
  void active.value
  if (!selected.value) return false
  const saved = readReadingSession(
    storageMode.value,
    selected.value.course,
    selected.value.subject,
  )
  return Boolean(
    saved?.pid && readingConfigKey(saved) === readingConfigKey(selected.value),
  )
})
let selectionVersion = 0
async function select(course: number, subject: number, linkedType?: number) {
  const version = ++selectionVersion
  const scope = studyScope()
  const saved =
    linkedType === undefined &&
    readReadingSession(storageMode.value, course, subject)
  selected.value = saved
    ? {
        ...saved,
        wrong_only:
          !props.favorites &&
          (route.query.wrongOnly === '1' || saved.wrong_only),
        favorite_only: props.favorites,
        categories: [...saved.categories],
        knowledge: [...saved.knowledge],
      }
    : {
        course,
        subject,
        type: linkedType ?? -1,
        sort_column: 'pid',
        order: 'asc',
        categories: [],
        knowledge: [],
        wrong_only: !props.favorites && route.query.wrongOnly === '1',
        favorite_only: props.favorites,
      }
  normalizeSelection()
  if (props.favorites && selected.value) {
    const subjectFavorites = favoriteSubjectItems(course, subject)
    if (
      selected.value.type !== -1 &&
      !subjectFavorites.some((item) => item.type === selected.value?.type)
    ) {
      selected.value.type = -1
      selected.value.categories = []
      selected.value.knowledge = []
    }
  }
  if (linkedType !== undefined) return
  const initialKey = readingConfigKey(selected.value)
  if (!saved && !props.favorites) {
    const migrated = await readSubjectReadingSession(
      storageMode.value,
      course,
      subject,
    )
    if (
      migrated &&
      version === selectionVersion &&
      scope === studyScope() &&
      !active.value &&
      selected.value &&
      readingConfigKey(selected.value) === initialKey
    ) {
      selected.value = {
        ...migrated,
        categories: [...migrated.categories],
        knowledge: [...migrated.knowledge],
      }
      normalizeSelection()
    }
  }
}
function normalizeSelection() {
  if (!selected.value) return
  if (selected.value.types?.length) {
    setTypes(
      selected.value.types.filter((type) =>
        types.value.some((item) => item.value === type),
      ),
    )
  }
  if (!types.value.some((item) => item.value === selected.value?.type)) {
    selected.value.type = -1
    selected.value.categories = []
    selected.value.knowledge = []
  }
  selected.value.sort_column = 'pid'
}
function changeWrongOnly(value: boolean | string) {
  if (!selected.value) return
  selected.value.wrong_only = value === true
}
function changeAutoRemoveWrong(value: boolean | string) {
  if (!selected.value) return
  selected.value.auto_remove_wrong = value === true
}
async function start() {
  reviewing.value = false
  if (!selected.value) return
  const version = ++startVersion
  const currentOwner = studyScope()
  const selection: ReadingConfig = {
    ...selected.value,
    categories: [...selected.value.categories],
    knowledge: [...selected.value.knowledge],
  }
  const saved = readReadingSession(
    storageMode.value,
    selection.course,
    selection.subject,
  )
  const configKey = readingConfigKey(selection)
  const resume = Boolean(
    props.favorites && saved && readingConfigKey(saved) === configKey,
  )
  const nextActive: ReadingSession = {
    ...selection,
    auto_remove_wrong: selection.wrong_only
      ? Boolean(selection.auto_remove_wrong)
      : false,
    seed: resume && saved ? saved.seed : createEventId(),
    pid: resume && saved ? saved.pid : undefined,
    index: resume && saved ? saved.index : 1,
  }
  if (
    props.mode === 'practice' &&
    practiceMode.value === 'mock' &&
    !props.favorites
  ) {
    resumed.value = null
    const mockConfig: ReadingSession = isFixedPtaMock.value
      ? {
          ...nextActive,
          type: -1,
          types: undefined,
          sort_column: 'pid',
          order: 'random',
          categories: [],
          knowledge: [],
          wrong_only: false,
          favorite_only: false,
          auto_remove_wrong: false,
          seed: createEventId(),
          pid: undefined,
          index: 1,
        }
      : {
          ...nextActive,
          seed: createEventId(),
          pid: undefined,
          index: 1,
        }
    const created = newPracticeSession('mock', mockConfig)
    if (isFixedPtaMock.value) {
      created.examBlueprint = PTA_V2611_MOCK_BLUEPRINT
      created.questionPoints = {}
    }
    mock.value = created
    active.value = null
    return
  }
  let matched: PracticeSession | null = null
  const isPracticeActivity =
    (props.favorites ? favoriteActivity.value : props.mode) === 'practice'
  if (resume && isPracticeActivity) {
    try {
      const sessions = await getPracticeSessions()
      if (version !== startVersion || currentOwner !== studyScope()) return
      matched =
        sessions.find(
          (item) =>
            item.mode === 'instant' &&
            !item.submittedAt &&
            !item.conflictCopy &&
            item.config.seed === nextActive.seed &&
            readingConfigKey(item.config) === configKey,
        ) ??
        sessions.find(
          (item) =>
            item.mode === 'instant' &&
            !item.submittedAt &&
            item.config.seed === nextActive.seed &&
            readingConfigKey(item.config) === configKey,
        ) ??
        null
    } catch {
      /* IndexedDB may be unavailable; fall back to a fresh session. */
    }
  }
  if (version !== startVersion || currentOwner !== studyScope()) return
  const resumedSession = matched
    ? {
        ...matched,
        config: {
          ...matched.config,
          auto_remove_wrong: nextActive.auto_remove_wrong,
        },
      }
    : null
  resumed.value = resumedSession
  resumedView.value = null
  active.value = resumedSession ? resumedSession.config : nextActive
  saveReadingSession(storageMode.value, active.value)
}
function position(value: { pid: string; index: number }) {
  if (!active.value || owner.value !== studyScope()) return
  active.value = { ...active.value, ...value }
  saveReadingSession(storageMode.value, active.value)
}
function chosenTypes(config: ReadingConfig) {
  return chosenReadingTypes(config)
}
function setTypes(values: number[]) {
  if (!selected.value) return
  const sorted = [...values].sort((a, b) => a - b)
  selected.value.type = sorted.length === 1 ? sorted[0] : -1
  selected.value.types = sorted.length > 1 ? sorted : undefined
}
const typeSelection = computed(() => {
  const values = selected.value ? chosenTypes(selected.value) : []
  return values.length ? values : [-1]
})
function changeTypes(values: number[]) {
  if (!selected.value) return
  const selectAll = values.includes(-1) && !typeSelection.value.includes(-1)
  const next = selectAll ? [] : values.filter((value) => value !== -1)
  if (!next.length && typeSelection.value.includes(-1)) return
  setTypes(next)
  selected.value.categories = []
  selected.value.knowledge = []
}
function summary(config: ReadingConfig) {
  return formatReadingConfigSummary(config, (value) =>
    store.renderQuestionType(value),
  )
}
watch(
  () => route.fullPath,
  () => {
    startVersion++
    expanded.value = false
    reviewing.value = false
    active.value = null
    resumed.value = null
    resumedView.value = null
    mock.value = null
  },
)
// Wait for the subject catalogue before applying a printed link.
watch(
  () => {
    if (props.favorites || direct.value || route.name !== props.mode) return
    const course = Number(route.query.course)
    const subject = Number(route.query.subject)
    const type = Number(route.query.type ?? -1)
    const lesson = groups.value
      .find((group) => group.course === course)
      ?.lessons.find((item) => item.subject === subject)
    if (
      !lesson ||
      (type !== -1 &&
        !lesson.question_types.some(
          (item) => item.type === type && item.count > 0,
        ))
    )
      return
    const pid =
      typeof route.query.pid === 'string' ? route.query.pid.trim() : ''
    return [course, subject, type, pid].join('|')
  },
  async (key) => {
    if (!key) return
    const [courseStr, subjectStr, typeStr, pid] = key.split('|')
    const course = Number(courseStr)
    const subject = Number(subjectStr)
    const type = Number(typeStr)
    expanded.value = false
    await select(course, subject, type)
    if (pid && props.mode === 'practice' && selected.value) {
      resumed.value = null
      mock.value = null
      active.value = {
        ...selected.value,
        categories: [],
        knowledge: [],
        wrong_only: false,
        favorite_only: false,
        auto_remove_wrong: false,
        seed: createEventId(),
        pid,
        index: 1,
      }
      saveReadingSession(storageMode.value, active.value)
    }
  },
  { immediate: true },
)
// Account changes must not persist a previous account's reading position.
watch(studyRecordVersion, () => {
  if (owner.value !== studyScope()) {
    startVersion++
    active.value = null
    resumed.value = null
    resumedView.value = null
    lastViewSession.value = null
    expanded.value = false
    selected.value = null
    mock.value = null
    owner.value = studyScope()
  }
})
</script>

<template>
  <QuestionRender
    v-if="mock"
    :key="`review:${mock.id}`"
    :session="mock.config"
    :practice-session="mock"
    :review-only="reviewing"
    @back="closeMock"
  />
  <QuestionView
    v-else-if="direct"
    :key="route.fullPath"
    @back="active = null"
  />
  <QuestionRender
    v-else-if="active && (favorites ? favoriteActivity : mode) === 'practice'"
    :key="resumed?.id ?? active.seed"
    :session="active"
    :resume-session="resumed ?? undefined"
    @review="reviewPractice"
    @back="closeActive"
    @position="position"
  />
  <QuestionView
    v-else-if="active"
    :key="resumedView?.id ?? active.seed"
    :session="active"
    :resume-session="resumedView ?? undefined"
    @back="closeActive"
    @position="position"
  />
  <div
    v-else
    class="relative flex h-full min-h-0 flex-col overflow-hidden text-(--color-base)"
    @keydown.esc="expanded && ($event.stopPropagation(), collapse())"
  >
    <StudySubjectPicker
      :clear-folder-kind="favorites ? 'favorite' : 'wrong'"
      @cleared="onFolderCleared"
      :groups="groups"
      :selected="selected"
      :loading="store.isGetQuestionInfo"
      :description="favorites ? '收藏 · 选择科目查看已收藏的题目。' : undefined"
      :count-label="favorites ? '道收藏' : '道题'"
      :activity="mode === 'practice' ? '练习' : '读题'"
      @select="select"
      :inert="expanded"
    >
      <template v-if="!favorites" #actions>
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-history"
          :to="mode === 'practice' ? '/practice/history' : '/view/history'"
          >{{ mode === 'practice' ? '刷题记录' : '背题记录' }}</UButton
        >
      </template>
    </StudySubjectPicker>
    <div v-if="selected" class="h-18 shrink-0">
      <Transition
        enter-active-class="transition-opacity duration-300 ease-out motion-reduce:transition-none"
        enter-from-class="opacity-0"
        leave-active-class="transition-opacity duration-200 ease-in motion-reduce:transition-none"
        leave-to-class="opacity-0"
      >
        <div
          v-if="expanded"
          class="absolute inset-0 z-10 bg-black/10 backdrop-blur-sm"
          @click="collapse"
        />
      </Transition>
      <section
        class="absolute inset-x-0 bottom-0 z-20 overflow-hidden border-t border-(--border-color-base) bg-(--color-surface-1) shadow-(--box-shadow-diverge) transition-[height,border-radius] duration-300 ease-out motion-reduce:transition-none"
        :class="expanded ? 'h-[85%] rounded-t-[20px]' : 'h-18 rounded-t-none'"
      >
        <div
          v-if="!expanded"
          class="flex h-full items-center justify-between gap-4 px-5 sm:px-8"
        >
          <strong class="truncate">{{ subjectName }}</strong>
          <UButton
            icon="i-lucide-arrow-right"
            color="primary"
            variant="solid"
            class="shrink-0 text-white"
            @click="expanded = true"
            >继续</UButton
          >
        </div>
        <div
          v-else
          class="h-full space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-8"
        >
          <header class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <UButton
                aria-label="返回选择科目"
                icon="i-lucide-arrow-left"
                color="neutral"
                variant="ghost"
                @click="collapse"
              />
              <h2 class="text-xl font-semibold">还差一步</h2>
            </div>
            <USelect
              :ui="{ content: 'z-[200]' }"
              v-if="favorites"
              v-model="favoriteActivity"
              :items="[
                { label: '背题', value: 'view' },
                { label: '刷题', value: 'practice' },
              ]"
              aria-label="收藏学习方式"
            />
            <div
              class="ml-auto flex max-w-full flex-wrap items-center justify-end gap-3"
            >
              <UTabs
                v-if="mode === 'practice' && !favorites"
                v-model="practiceMode"
                size="xl"
                :items="modes"
                :content="false"
                aria-label="刷题模式"
                class="w-fit max-w-full"
              />
              <span
                v-if="favorites && favoriteActivity === 'view' && canResume"
                class="text-sm text-(--color-base--subtle)"
                >将继续上次的阅读位置</span
              >
              <UButton
                icon="i-lucide-book-open"
                color="primary"
                variant="solid"
                class="shrink-0 text-white"
                @click="start"
                >{{
                  favorites
                    ? '查看收藏题'
                    : mode === 'view'
                      ? '进入背题'
                      : practiceMode === 'mock'
                        ? '进入模拟测试'
                        : '进入刷题'
                }}</UButton
              >
            </div>
          </header>
          <Transition
            mode="out-in"
            enter-active-class="transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none"
            enter-from-class="opacity-0 translate-y-2 motion-reduce:translate-y-0"
            leave-active-class="transition-opacity duration-100 ease-in motion-reduce:transition-none"
            leave-to-class="opacity-0"
          >
            <div :key="practiceMode" class="space-y-6">
              <div
                v-if="lastSession"
                class="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-(--border-color-base) p-4"
              >
                <div class="min-w-0 space-y-1">
                  <h3 class="font-semibold">恢复上次记录</h3>
                  <p class="text-sm wrap-anywhere text-(--color-base--subtle)">
                    {{
                      lastSession.examBlueprint
                        ? '标准卷'
                        : summary(lastSession.config)
                    }}
                  </p>
                  <p class="text-sm text-(--color-base--subtle)">
                    开始于
                    {{ new Date(lastSession.startedAt).toLocaleString() }} ·
                    {{
                      lastSession.sequence?.length ||
                      lastSession.questions.length
                    }}
                    题
                  </p>
                </div>
                <div class="flex flex-wrap gap-2">
                  <UButton
                    color="neutral"
                    variant="outline"
                    icon="i-lucide-chart-no-axes-combined"
                    :disabled="!lastSession.questions.length"
                    @click="openLast(lastSession, true)"
                    >查看分析</UButton
                  >
                  <UButton
                    icon="i-lucide-play"
                    @click="openLast(lastSession, false)"
                    >恢复进度</UButton
                  >
                </div>
              </div>
              <div
                v-else-if="mode === 'view' && lastViewSession"
                class="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-(--border-color-base) p-4"
              >
                <div class="min-w-0 space-y-1">
                  <h3 class="font-semibold">恢复上次记录</h3>
                  <p class="text-sm wrap-anywhere text-(--color-base--subtle)">
                    {{ summary(lastViewSession.config) }}
                  </p>
                  <p class="text-sm text-(--color-base--subtle)">
                    开始于
                    {{ new Date(lastViewSession.startedAt).toLocaleString() }}
                    <template v-if="lastViewSession.totalQuestions">
                      · 第 {{ lastViewSession.index }} /
                      {{ lastViewSession.totalQuestions }} 题
                    </template>
                    <template v-else-if="lastViewSession.index">
                      · 第 {{ lastViewSession.index }} 题
                    </template>
                  </p>
                </div>
                <div class="flex flex-wrap gap-2">
                  <UButton
                    icon="i-lucide-play"
                    @click="openLastView(lastViewSession)"
                    >恢复进度</UButton
                  >
                </div>
              </div>
              <p v-if="isFixedPtaMock">
                固定组卷 · 48 题 / 满分 100 分 · 单选 10×1 · 多选
                9×2（全对得分）· 判断 18×1 · Python 3×10 · SQL 8×3
              </p>
              <template v-else>
                <div v-if="!favorites" class="flex flex-wrap gap-5">
                  <UCheckbox
                    :model-value="selected.wrong_only"
                    label="只看错题"
                    @update:model-value="changeWrongOnly"
                  />
                  <UCheckbox
                    v-if="mode === 'practice'"
                    :disabled="!selected.wrong_only"
                    :model-value="
                      selected.wrong_only && Boolean(selected.auto_remove_wrong)
                    "
                    label="答对后自动移出错题"
                    @update:model-value="changeAutoRemoveWrong"
                  />
                </div>
                <div class="flex flex-wrap items-center gap-5">
                  <USelect
                    :ui="{ content: 'z-[200]' }"
                    multiple
                    :model-value="typeSelection"
                    :items="types"
                    aria-label="题型"
                    class="w-56 max-w-full"
                    @update:model-value="changeTypes"
                  />
                  <UTabs
                    v-model="selected.order"
                    size="xl"
                    :content="false"
                    :items="orders"
                    aria-label="题目顺序"
                    class="w-fit max-w-full"
                  />
                </div>
                <QuestionTags
                  v-model:categories="selected.categories"
                  v-model:knowledge="selected.knowledge"
                  :course="selected.course"
                  :subject="selected.subject"
                  :type="selected.type"
                  :types="selected.types"
                />
              </template>
            </div>
          </Transition>
        </div>
      </section>
    </div>
  </div>
</template>
