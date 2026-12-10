<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { useQuestionStore } from '@/stores/question'
import { getCatalog, type CatalogQuestion } from '@/services/learning'
import {
  getMemoryStates,
  memoryEligible,
  type MemoryState,
} from '@/services/memory'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import StudySubjectPicker from '@/components/question/StudySubjectPicker.vue'
import MemorySession from '@/components/question/MemorySession.vue'

const questions = useQuestionStore()
const catalog = shallowRef<CatalogQuestion[]>([])
const states = shallowRef<MemoryState[]>([])
const selected = ref<{ course: number; subject: number } | null>(null)
const type = ref(-1)
const active = ref(false)
const loading = ref(true)
const error = ref('')
const now = ref(Date.now())
let revision = 0
let stateRevision = 0
let owner = studyScope()
const groups = computed(() => [
  {
    title: '通识课',
    course: 1,
    lessons: questions.questionInfo.cultural_lesson.map((lesson) => ({
      ...lesson,
      count: scope(1, lesson.subject).length,
      disabled: !scope(1, lesson.subject).length,
    })),
  },
  {
    title: '专业课',
    course: 2,
    lessons: questions.questionInfo.profession_lesson.map((lesson) => ({
      ...lesson,
      count: scope(2, lesson.subject).length,
      disabled: !scope(2, lesson.subject).length,
    })),
  },
])
const subjectCatalog = computed(() => {
  const groups = new Map<string, CatalogQuestion[]>()
  for (const q of catalog.value) {
    if (!memoryEligible(q)) continue
    const key = `${q.course}:${q.subject}`
    const group = groups.get(key) || []
    group.push(q)
    groups.set(key, group)
  }
  return groups
})
const scope = (course: number, subject: number) =>
  subjectCatalog.value.get(`${course}:${subject}`) || []
const applicable = computed(() =>
  selected.value ? scope(selected.value.course, selected.value.subject) : [],
)
const filtered = computed(() =>
  applicable.value.filter((q) => type.value === -1 || q.type === type.value),
)
const summary = computed(() => {
  const ids = new Set(filtered.value.map((q) => q.pid))
  const learned = states.value.filter((s) => ids.has(s.pid))
  return {
    fresh: filtered.value.length - learned.length,
    due: learned.filter((s) => s.due_at <= now.value).length,
    wrong: learned.filter((s) => s.wrong).length,
  }
})
const types = computed(() => [
  { label: '所有选择题', value: -1 },
  ...[0, 1, 2]
    .filter((value) => applicable.value.some((q) => q.type === value))
    .map((value) => ({ label: questions.renderQuestionType(value)!, value })),
])
async function load() {
  const version = ++revision
  const progressVersion = ++stateRevision
  const scopeOwner = studyScope()
  loading.value = true
  error.value = ''
  try {
    const [items, progress] = await Promise.all([
      getCatalog(),
      getMemoryStates(scopeOwner),
    ])
    if (version !== revision || scopeOwner !== studyScope()) return
    catalog.value = items
    if (progressVersion === stateRevision) states.value = progress
    now.value = Date.now()
  } catch {
    if (version === revision)
      error.value = '无法加载记忆学习信息，请检查网络后重试。'
  } finally {
    if (version === revision) loading.value = false
  }
}
function select(course: number, subject: number) {
  now.value = Date.now()
  selected.value = { course, subject }
  type.value = -1
}
async function refreshStates() {
  const version = ++stateRevision
  const scopeOwner = studyScope()
  try {
    const progress = await getMemoryStates(scopeOwner)
    if (version !== stateRevision || scopeOwner !== studyScope()) return
    states.value = progress
    now.value = Date.now()
  } catch {
    if (version === stateRevision)
      error.value = '无法读取本机记忆记录，请重试。'
  }
}
watch(studyRecordVersion, async () => {
  if (owner !== studyScope()) {
    owner = studyScope()
    active.value = false
    selected.value = null
    await load()
    return
  }
  // Session owns its live refresh; avoid fetching the catalog on every answer.
  if (!active.value) await refreshStates()
})
watch(active, (value) => {
  if (!value) void refreshStates()
})
onMounted(load)
onBeforeUnmount(() => {
  revision++
  stateRevision++
})
</script>

<template>
  <div class="page-container-slide !p-0">
    <MemorySession
      v-if="active && selected"
      :course="selected.course"
      :subject="selected.subject"
      :type="type"
      @back="active = false"
    />
    <div v-else class="flex h-full min-h-0 flex-col text-(--color-base)">
      <StudySubjectPicker
        :groups="groups"
        :selected="selected"
        :loading="loading || questions.isGetQuestionInfo"
        :disabled="loading || !!error"
        description="记忆 · 到期复习优先，每完成五道复习穿插一道新题。仅支持单选、多选和判断题，进度与刷题独立。"
        count-label="道选择题"
        @select="select"
      >
        <div v-if="error" role="alert" class="mb-4">
          <p class="mb-3 text-error">{{ error }}</p>
          <UButton color="neutral" variant="outline" @click="load"
            >重试</UButton
          >
        </div>
      </StudySubjectPicker>
      <section
        v-if="selected"
        class="shrink-0 border-t border-(--border-color-base) bg-(--color-surface-1) p-4 shadow-(--box-shadow-diverge) sm:px-6"
      >
        <div class="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h2 class="min-w-0 font-semibold">
            {{
              questions.renderQuestionSubject(selected.course, selected.subject)
            }}
          </h2>
          <div class="ml-auto flex flex-wrap items-center justify-end gap-2">
            <USelect
              v-model="type"
              size="sm"
              :items="types"
              aria-label="记忆题型"
              class="h-8 min-h-8 shrink-0"
            />
            <UButton
              icon="i-lucide-book-open"
              color="primary"
              variant="solid"
              size="sm"
              class="h-8 min-h-8 shrink-0"
              :disabled="loading || !!error || !filtered.length"
              @click="active = true"
              >开始记忆</UButton
            >
          </div>
        </div>
        <p class="mt-3 text-sm text-(--color-base--subtle)">
          新题 {{ summary.fresh }} · 到期复习 {{ summary.due }} · 记忆错题
          {{ summary.wrong }}
        </p>
      </section>
    </div>
  </div>
</template>
