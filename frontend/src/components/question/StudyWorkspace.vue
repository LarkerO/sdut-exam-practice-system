<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuestionStore } from '@/stores/question'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
import PracticeHistory from './PracticeHistory.vue'
import {
  newPracticeSession,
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

const MockPracticeSession = defineAsyncComponent({
  loader: () => import('./MockPracticeSession.vue'),
  loadingComponent: QuestionPageLoading,
  errorComponent: QuestionPageLoading,
  delay: 0,
})
const practiceMode = ref<'instant' | 'mock'>('instant')
const mock = ref<PracticeSession | null>(null)
const historyVisible = ref(false)
const historyVersion = ref(0)
function closeActive() {
  active.value = null
  historyVersion.value++
}
function closeMock() {
  mock.value = null
  historyVersion.value++
}
const props = defineProps<{ mode: 'practice' | 'view'; favorites?: boolean }>()
const storageMode = computed(() => (props.favorites ? 'favorites' : props.mode))
const route = useRoute()
const store = useQuestionStore()
const selected = ref<ReadingConfig | null>(null)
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
const groups = computed(() => [
  { title: '通识课', course: 1, lessons: store.questionInfo.cultural_lesson },
  { title: '专业课', course: 2, lessons: store.questionInfo.profession_lesson },
])
const types = computed(() => {
  const lesson = groups.value
    .find((group) => group.course === selected.value?.course)
    ?.lessons.find((item) => item.subject === selected.value?.subject)
  return [
    { label: '所有题型', value: -1 },
    ...[0, 1, 2, 3, 4, 8]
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
async function select(course: number, subject: number) {
  const version = ++selectionVersion
  const scope = studyScope()
  const saved = readReadingSession(storageMode.value, course, subject)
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
        type: -1,
        sort_column: 'pid',
        order: 'asc',
        categories: [],
        knowledge: [],
        wrong_only: !props.favorites && route.query.wrongOnly === '1',
        favorite_only: props.favorites,
      }
  normalizeSelection()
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
function start() {
  if (!selected.value) return
  const saved = readReadingSession(
    storageMode.value,
    selected.value.course,
    selected.value.subject,
  )
  const resume =
    saved && readingConfigKey(saved) === readingConfigKey(selected.value)
  active.value = {
    ...selected.value,
    categories: [...selected.value.categories],
    knowledge: [...selected.value.knowledge],
    seed: resume ? saved.seed : createEventId(),
    pid: resume ? saved.pid : undefined,
    index: resume ? saved.index : 1,
  }
  if (
    props.mode === 'practice' &&
    practiceMode.value === 'mock' &&
    !props.favorites
  ) {
    mock.value = newPracticeSession('mock', {
      ...active.value,
      seed: createEventId(),
      pid: undefined,
      index: 1,
    })
    active.value = null
    return
  }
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
    active.value = null
    mock.value = null
  },
)
// Account changes must not persist a previous account's reading position.
watch(studyRecordVersion, () => {
  if (owner.value !== studyScope()) {
    active.value = null
    selected.value = null
    mock.value = null
    owner.value = studyScope()
  }
})
</script>

<template>
  <MockPracticeSession v-if="mock" :session="mock" @back="closeMock" />
  <QuestionView
    v-else-if="direct"
    :key="route.fullPath"
    @back="active = null"
  />
  <component
    :is="
      (favorites ? favoriteActivity : mode) === 'practice'
        ? QuestionRender
        : QuestionView
    "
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
        <USelect
          v-model="practiceMode"
          :items="[
            { label: '即时反馈', value: 'instant' },
            { label: '模拟测试', value: 'mock' },
          ]"
          aria-label="刷题模式"
        />
        <span class="text-sm text-(--color-base--subtle)">{{
          practiceMode === 'mock'
            ? '全部答完后交卷批改，中途退出可从记录恢复。'
            : '每题作答后立即查看反馈。'
        }}</span>
        <UButton
          class="ml-auto"
          color="neutral"
          variant="ghost"
          icon="i-lucide-history"
          @click="historyVisible = !historyVisible"
          >刷题记录</UButton
        >
      </div>
      <PracticeHistory
        v-if="historyVisible"
        :key="historyVersion"
        @open="mock = $event"
      />
    </div>
    <StudySubjectPicker
      :groups="groups"
      :selected="selected"
      :loading="store.isGetQuestionInfo"
      :description="favorites ? '收藏 · 选择科目查看已收藏的题目。' : undefined"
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
            <div v-if="canResume" class="text-xs text-(--color-base--subtle)">
              将继续上次的阅读位置
            </div>
          </div>
          <div
            class="ml-auto flex flex-wrap items-center justify-end gap-2 lg:flex-nowrap"
          >
            <UCheckbox
              v-if="!favorites"
              :model-value="selected.wrong_only"
              label="只看错题"
              class="shrink-0"
              @update:model-value="changeWrongOnly"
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
                  : mode === 'practice'
                    ? '开始刷题'
                    : '开始背题'
              }}</UButton
            >
          </div>
        </div>
        <div v-show="showFilters" class="mt-2 max-h-[25vh] overflow-y-auto">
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
