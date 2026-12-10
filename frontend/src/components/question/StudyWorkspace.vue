<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuestionStore } from '@/stores/question'
import { studyRecordVersion } from '@/services/study-changes'
import { studyScope } from '@/idb/idb'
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

const props = defineProps<{ mode: 'practice' | 'view' }>()
const route = useRoute()
const store = useQuestionStore()
const selected = ref<ReadingConfig | null>(null)
const active = ref<ReadingSession | null>(null)
const showFilters = ref(true)
const owner = ref(studyScope())
const direct = computed(
  () => props.mode === 'view' && typeof route.params.pid === 'string',
)
const groups = computed(() => [
  { title: '通识课', course: 1, lessons: store.questionInfo.cultural_lesson },
  { title: '专业课', course: 2, lessons: store.questionInfo.profession_lesson },
])
const icons = [
  'i-lucide-book-open',
  'i-lucide-calculator',
  'i-lucide-languages',
  'i-lucide-landmark',
  'i-lucide-flask-conical',
  'i-lucide-cpu',
]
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
  selected.value?.wrong_only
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
    props.mode,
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
  const saved = readReadingSession(props.mode, course, subject)
  selected.value = saved
    ? {
        ...saved,
        wrong_only: route.query.wrongOnly === '1' || saved.wrong_only,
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
        wrong_only: route.query.wrongOnly === '1',
      }
  normalizeSelection()
  const initialKey = readingConfigKey(selected.value)
  if (!saved) {
    const migrated = await readSubjectReadingSession(
      props.mode,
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
    props.mode,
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
  saveReadingSession(props.mode, active.value)
}
function position(value: { pid: string; index: number }) {
  if (!active.value || owner.value !== studyScope()) return
  active.value = { ...active.value, ...value }
  saveReadingSession(props.mode, active.value)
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
  },
)
// Account changes must not persist a previous account's reading position.
watch(studyRecordVersion, () => {
  if (owner.value !== studyScope()) {
    active.value = null
    selected.value = null
    owner.value = studyScope()
  }
})
</script>

<template>
  <QuestionView v-if="direct" @back="active = null" />
  <component
    :is="mode === 'practice' ? QuestionRender : QuestionView"
    v-else-if="active"
    :session="active"
    @back="active = null"
    @position="position"
  />
  <div v-else class="flex h-full min-h-0 flex-col text-(--color-base)">
    <div class="min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">
      <h1 class="mb-2 text-2xl font-semibold">选择科目</h1>
      <p class="mb-8 text-sm text-(--color-base--subtle)">
        选一本书，按自己的节奏{{ mode === 'practice' ? '练习' : '读题' }}。
      </p>
      <p v-if="store.isGetQuestionInfo" role="status" class="py-6 text-sm">
        正在加载科目…
      </p>
      <section v-for="group in groups" :key="group.course" class="mb-9">
        <h2 class="mb-4 text-base font-semibold">{{ group.title }}</h2>
        <div
          class="flex flex-wrap gap-5 sm:gap-7"
          role="group"
          :aria-label="group.title"
        >
          <button
            v-for="(lesson, index) in group.lessons"
            :key="lesson.subject"
            type="button"
            class="group relative w-32 cursor-pointer rounded-[10px] p-1 text-left outline-offset-4 sm:w-36"
            :aria-pressed="
              selected?.course === group.course &&
              selected?.subject === lesson.subject
            "
            :aria-label="lesson.name"
            @click="select(group.course, lesson.subject)"
          >
            <span
              class="relative flex aspect-[3/4] flex-col overflow-hidden rounded-r-md border border-(--border-color-base--darker) shadow-md transition group-hover:-translate-y-1"
              :class="
                selected?.course === group.course &&
                selected?.subject === lesson.subject
                  ? 'ring-2 ring-(--color-primary) ring-offset-4 ring-offset-(--color-surface-0)'
                  : ''
              "
              :style="{
                '--book-accent': `hsl(calc(var(--color-primary__h) + ${(index % 5) * 27 - 50}) 32% 46%)`,
                background:
                  'color-mix(in srgb, var(--book-accent) 32%, var(--color-surface-1))',
              }"
            >
              <span
                class="absolute inset-y-0 left-0 w-2 border-r border-(--border-color-base--darker) bg-(--border-color-base)"
              />
              <span
                class="mt-5 min-h-16 bg-(--background-color-overlay--lighter) py-3 pr-2 pl-5 text-sm leading-5 font-semibold"
                >{{ lesson.name }}</span
              >
              <UIcon
                :name="icons[(index + (group.course - 1) * 3) % icons.length]"
                class="my-5 ml-auto mr-4 size-12 text-(--color-primary) opacity-60"
              />
              <UIcon
                v-if="
                  selected?.course === group.course &&
                  selected?.subject === lesson.subject
                "
                name="i-lucide-circle-check"
                class="absolute right-2 bottom-2 size-5 text-(--color-primary)"
              />
            </span>
            <span class="mt-3 block text-xs text-(--color-base--subtle)"
              >{{ lesson.count }} 道题</span
            >
          </button>
        </div>
        <p
          v-if="!store.isGetQuestionInfo && !group.lessons.length"
          class="text-sm text-(--color-base--subtle)"
        >
          暂无科目
        </p>
      </section>
    </div>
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
              :model-value="selected.wrong_only"
              label="只看错题"
              class="shrink-0"
              @update:model-value="changeWrongOnly"
            />
            <UButton
              icon="i-lucide-list-filter"
              size="sm"
              class="h-8 shrink-0"
              color="neutral"
              :variant="showFilters ? 'soft' : 'ghost'"
              :aria-expanded="showFilters"
              @click="showFilters = !showFilters"
              >筛选</UButton
            >
            <USelect
              size="sm"
              class="h-8 shrink-0"
              :model-value="selected.type"
              :items="types"
              aria-label="题型"
              @update:model-value="changeType"
            />
            <USelect
              v-model="selected.sort_column"
              size="sm"
              class="h-8 shrink-0"
              :items="sorts"
              aria-label="排序依据"
            />
            <USelect
              v-model="selected.order"
              size="sm"
              class="h-8 shrink-0"
              :items="orders"
              aria-label="题目顺序"
            />
            <UButton
              icon="i-lucide-book-open"
              size="sm"
              class="h-8 shrink-0"
              color="primary"
              variant="solid"
              @click="start"
              >开始读题</UButton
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
