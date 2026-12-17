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
let startVersion = 0
function closeActive() {
  startVersion++
  active.value = null
  resumed.value = null
}
function closeMock() {
  startVersion++
  mock.value = null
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
const showFilters = ref(true)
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
    { label: '所有题型', value: -1 },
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
const sorts = computed(() => [
  { label: '题目编号', value: 'pid' },
  selected.value?.favorite_only
    ? { label: '收藏时间', value: 'wrong_time' }
    : selected.value?.wrong_only
      ? { label: '做错时间', value: 'wrong_time' }
      : { label: '出现概率', value: 'crawl_count' },
])
const orders = [
  { label: '升序', value: 'asc' },
  { label: '降序', value: 'desc' },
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
  if (!types.value.some((item) => item.value === selected.value?.type)) {
    selected.value.type = -1
    selected.value.categories = []
    selected.value.knowledge = []
  }
  if (!sorts.value.some((item) => item.value === selected.value?.sort_column))
    selected.value.sort_column = 'pid'
}
function changeWrongOnly(value: boolean | string) {
  if (!selected.value) return
  selected.value.wrong_only = value === true
  if (
    selected.value.sort_column === 'wrong_time' ||
    selected.value.sort_column === 'crawl_count'
  )
    selected.value.sort_column = 'pid'
}
function changeAutoRemoveWrong(value: boolean | string) {
  if (!selected.value) return
  selected.value.auto_remove_wrong = value === true
}
async function start() {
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
  const resume = Boolean(saved && readingConfigKey(saved) === configKey)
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
  active.value = resumedSession ? resumedSession.config : nextActive
  saveReadingSession(storageMode.value, active.value)
}
function position(value: { pid: string; index: number }) {
  if (!active.value || owner.value !== studyScope()) return
  active.value = { ...active.value, ...value }
  saveReadingSession(storageMode.value, active.value)
}
function changeType(type: number) {
  if (!selected.value) return
  selected.value.type = type
  selected.value.categories = []
  selected.value.knowledge = []
}
watch(
  () => route.fullPath,
  () => {
    startVersion++
    active.value = null
    resumed.value = null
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
    const pid = typeof route.query.pid === 'string' ? route.query.pid.trim() : ''
    return [course, subject, type, pid].join('|')
  },
  async (key) => {
    if (!key) return
    const [courseStr, subjectStr, typeStr, pid] = key.split('|')
    const course = Number(courseStr)
    const subject = Number(subjectStr)
    const type = Number(typeStr)
    showFilters.value = true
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
    selected.value = null
    mock.value = null
    owner.value = studyScope()
  }
})
</script>

<template>
  <QuestionRender
    v-if="mock"
    :key="mock.id"
    :session="mock.config"
    :practice-session="mock"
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
    @back="closeActive"
    @position="position"
  />
  <QuestionView
    v-else-if="active"
    :session="active"
    @back="closeActive"
    @position="position"
  />
  <div v-else class="flex h-full min-h-0 flex-col text-(--color-base)">
    <div
      v-if="mode === 'practice' && !favorites"
      class="shrink-0 border-b border-(--border-color-base) p-3"
    >
      <div class="flex flex-wrap items-center gap-3">
        <UFieldGroup role="group" aria-label="刷题模式">
          <UButton
            v-for="item in [
              { label: '即时反馈', value: 'instant' as const },
              { label: '模拟测试', value: 'mock' as const },
            ]"
            :key="item.value"
            :color="practiceMode === item.value ? 'primary' : 'neutral'"
            :variant="practiceMode === item.value ? 'solid' : 'outline'"
            :aria-pressed="practiceMode === item.value"
            @click="practiceMode = item.value"
            >{{ item.label }}</UButton
          >
        </UFieldGroup>
        <UButton
          class="ml-auto"
          color="neutral"
          variant="ghost"
          icon="i-lucide-history"
          to="/practice/history"
          >刷题记录</UButton
        >
      </div>
    </div>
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
    />
    <Transition
      mode="out-in"
      enter-active-class="transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none"
      enter-from-class="translate-y-3 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition-[opacity,transform] duration-150 ease-in motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="selected"
        :key="`${selected.course}:${selected.subject}`"
        class="shrink-0 border-t border-(--border-color-base) bg-(--color-surface-1) p-4 shadow-(--box-shadow-diverge) sm:px-6"
      >
        <div class="flex flex-wrap items-center gap-x-4 gap-y-3 lg:flex-nowrap">
          <div class="min-w-0 lg:max-w-48">
            <div class="truncate font-semibold">{{ subjectName }}</div>
            <div v-if="isFixedPtaMock" class="text-xs text-(--color-base--subtle)">
              固定组卷：48 题 / 满分 100 分
            </div>
            <div v-else-if="canResume" class="text-xs text-(--color-base--subtle)">
              将继续上次的阅读位置
            </div>
          </div>
          <div
            class="ml-auto flex flex-wrap items-center justify-end gap-2 lg:flex-nowrap"
          >
            <p
              v-if="isFixedPtaMock"
              class="text-xs text-(--color-base--subtle)"
            >
              单选 10×1 · 多选 9×2（全对得分）· 判断 18×1 · Python 3×10 · SQL 8×3
            </p>
            <template v-else>
            <UCheckbox
              v-if="!favorites"
              :model-value="selected.wrong_only"
              label="只看错题"
              class="shrink-0"
              @update:model-value="changeWrongOnly"
            />
            <UCheckbox
              v-if="mode === 'practice' && !favorites && selected.wrong_only"
              :model-value="Boolean(selected.auto_remove_wrong)"
              label="答对后自动移出错题集"
              class="shrink-0"
              @update:model-value="changeAutoRemoveWrong"
            />
            <USelect
              v-if="favorites"
              v-model="favoriteActivity"
              :items="[
                { label: '背题', value: 'view' },
                { label: '刷题', value: 'practice' },
              ]"
              size="sm"
              aria-label="收藏学习方式"
            />
            <UButton
              icon="i-lucide-list-filter"
              size="sm"
              class="h-8 min-h-8 shrink-0"
              color="neutral"
              :variant="showFilters ? 'soft' : 'ghost'"
              :aria-expanded="showFilters"
              @click="showFilters = !showFilters"
              >筛选</UButton
            >
            <USelect
              size="sm"
              class="h-8 min-h-8 shrink-0"
              :model-value="selected.type"
              :items="types"
              aria-label="题型"
              @update:model-value="changeType"
            />
            <USelect
              v-model="selected.sort_column"
              size="sm"
              class="h-8 min-h-8 shrink-0"
              :items="sorts"
              aria-label="排序依据"
            />
            <USelect
              v-model="selected.order"
              size="sm"
              class="h-8 min-h-8 shrink-0"
              :items="orders"
              aria-label="题目顺序"
            />
            </template>
            <UButton
              icon="i-lucide-book-open"
              size="sm"
              class="h-8 min-h-8 shrink-0"
              color="primary"
              variant="solid"
              @click="start"
              >{{
                favorites
                  ? '查看收藏题'
                  : isFixedPtaMock
                    ? '开始模拟测试'
                    : mode === 'practice'
                      ? '开始刷题'
                      : '开始背题'
              }}</UButton
            >
          </div>
        </div>
        <div
          v-if="!isFixedPtaMock"
          v-show="showFilters"
          class="mt-2 max-h-[25vh] overflow-y-auto"
        >
          <QuestionTags
            :key="`${selected.course}:${selected.subject}`"
            v-model:categories="selected.categories"
            v-model:knowledge="selected.knowledge"
            :course="selected.course"
            :subject="selected.subject"
            :type="selected.type"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>
