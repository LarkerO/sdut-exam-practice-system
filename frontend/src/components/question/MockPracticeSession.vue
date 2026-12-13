<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { get, type ApiEnvelope } from '@/api/api'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import {
  practiceWriteVersion,
  submitPracticeSession,
  savePracticeSession,
  formatDuration,
  type PracticeSession,
  type SessionQuestion,
} from '@/services/practice-sessions'
import { getWrongQuestionPage } from '@/services/wrong-question-page'
import { toggleQuestionChoice } from '@/services/question-options'
import { useUserStore } from '@/stores/user'
import {
  preparingReload,
  databaseReloadRequired,
} from '@/services/local-writes'
import { useQuestionStore } from '@/stores/question'
import QuestionContent from './QuestionContent.vue'
import QuestionOptions from './QuestionOptions.vue'
import QuestionView from './QuestionView.vue'
import QuestionShareButton from './QuestionShareButton.vue'
import FontSizeControl from './FontSizeControl.vue'
import StudySpinner from './StudySpinner.vue'

const props = defineProps<{ session: PracticeSession }>()
const emit = defineEmits<{ back: [] }>()
const record = ref<PracticeSession>(JSON.parse(JSON.stringify(props.session)))
const questions = useQuestionStore()
const user = useUserStore()
const busy = ref(false)
const error = ref('')
const current = computed(() => record.value.questions[record.value.index])
const submitted = computed(
  () => Boolean(record.value.submittedAt) || record.value.mode === 'instant',
)
const invalid = computed(() => {
  void studyRecordVersion.value
  return (
    record.value.owner !== studyScope() ||
    record.value.revision !== practiceWriteVersion(record.value.owner) ||
    preparingReload.value ||
    databaseReloadRequired.value
  )
})
const answered = computed(
  () => record.value.questions.filter((q) => complete(q)).length,
)
const choice = computed(() =>
  current.value ? record.value.answers[current.value.pid] || [] : [],
)
const text = computed({
  get: () => String(choice.value[0] || ''),
  set: (value) => update([value]),
})
let timer: ReturnType<typeof setInterval>
let lastTick = Date.now()
let disposed = false
let writes = Promise.resolve()
function persist() {
  const snapshot: PracticeSession = JSON.parse(JSON.stringify(record.value))
  writes = writes.catch(() => {}).then(() => savePracticeSession(snapshot))
  return writes
}
function report(cause: unknown) {
  error.value = cause instanceof Error ? cause.message : '保存失败，请重试'
}
function update(value: string[] | string[][]) {
  if (!current.value || busy.value || submitted.value || invalid.value) return
  record.value.answers[current.value.pid] = value
  void persist().catch(report)
}
function choose(id: number, sub?: number) {
  if (!current.value) return
  if (sub !== undefined) {
    const value = JSON.parse(JSON.stringify(choice.value)) as string[][]
    value[sub] = toggleQuestionChoice(
      Array.isArray(value[sub]) ? value[sub] : [],
      id,
      1,
    )
    update(value)
  } else
    update(
      toggleQuestionChoice(choice.value as string[], id, current.value.type),
    )
}
function complete(q: SessionQuestion) {
  const value = record.value.answers[q.pid]
  if (!value?.length) return false
  if (q.type === 8)
    return Boolean(
      q.sub_options?.length &&
      q.sub_options.every(
        (_, index) => Array.isArray(value[index]) && value[index].length,
      ),
    )
  return value.every((item) => typeof item === 'string' && item.trim())
}
function tick() {
  const now = Date.now()
  if (!submitted.value && !busy.value && !invalid.value && !document.hidden)
    record.value.elapsed += now - lastTick
  lastTick = now
}
async function load() {
  busy.value = true
  error.value = ''
  try {
    if (!record.value.questions.length) {
      const config = record.value.config
      const items = new Map<number, SessionQuestion>()
      let total = 1
      for (let index = 1; index <= total; ) {
        const page =
          config.wrong_only || config.favorite_only
            ? await getWrongQuestionPage<SessionQuestion>(config, { index })
            : (
                await get<
                  ApiEnvelope<{
                    questions: SessionQuestion[]
                    sequence: string[]
                  }>
                >('/question/practice', {
                  ...config,
                  random_seed: config.seed,
                  categories: config.categories.join('|'),
                  knowledge: config.knowledge.join('|'),
                  index,
                })
              ).data.data
        if (disposed || invalid.value) return
        total = page.sequence.length
        for (const q of page.questions) items.set(q.index, q)
        const next = Math.max(index, ...page.questions.map((q) => q.index)) + 1
        if (index <= total && !page.questions.length)
          throw new Error('题目未能完整加载，请重试')
        index = next
      }
      if (items.size !== total) throw new Error('题目未能完整加载，请重试')
      record.value.questions = [...items.values()].sort(
        (a, b) => a.index - b.index,
      )
      if (!items.size) throw new Error('没有匹配的题目，请返回调整筛选条件')
    }
    await persist()
  } catch (cause) {
    report(cause)
  } finally {
    busy.value = false
    lastTick = Date.now()
  }
}
const canonical = (value: string[] | string[][]) =>
  JSON.stringify(
    value.some(Array.isArray)
      ? value.map((item) => (Array.isArray(item) ? [...item].sort() : item))
      : [...value].sort(),
  )
async function submit() {
  if (
    busy.value ||
    error.value ||
    submitted.value ||
    invalid.value ||
    answered.value !== record.value.questions.length ||
    !answered.value
  )
    return
  tick()
  busy.value = true
  try {
    for (const q of record.value.questions) {
      const answer = record.value.answers[q.pid]
      // Written questions require review against the reference; no guessed score.
      record.value.results[q.pid] =
        q.type === 4 || !q.answer?.length
          ? null
          : q.type === 3
            ? (q.answer as string[]).some(
                (a) =>
                  a.trim().toLocaleLowerCase().replace(/\s+/g, '') ===
                  String(answer[0])
                    .trim()
                    .toLocaleLowerCase()
                    .replace(/\s+/g, ''),
              )
            : canonical(answer) === canonical(q.answer)
    }
    record.value.submittedAt = Date.now()
    record.value.index = 0
    await writes.catch(() => {})
    await submitPracticeSession(record.value)
    user.scheduleSync()
  } catch (cause) {
    record.value.submittedAt = undefined
    report(cause)
  } finally {
    busy.value = false
  }
}
function navigate(offset: number) {
  record.value.index += offset
  void persist().catch(report)
}
async function retry() {
  if (!record.value.questions.length) {
    await load()
    return
  }
  try {
    await persist()
    error.value = ''
  } catch (cause) {
    report(cause)
  }
}
async function back() {
  tick()
  try {
    await persist()
    emit('back')
  } catch (cause) {
    report(cause)
  }
}
watch(invalid, (value) => {
  if (value) emit('back')
})
onMounted(async () => {
  await load()
  if (disposed) return
  window.addEventListener('pagehide', saveOnHide)
  document.addEventListener('visibilitychange', visibilityChanged)
  timer = setInterval(() => {
    tick()
    if (!submitted.value && !busy.value && !invalid.value)
      void persist().catch(report)
  }, 5000)
})
function saveOnHide() {
  tick()
  if (!invalid.value && !busy.value && !submitted.value)
    void persist().catch(report)
}
function visibilityChanged() {
  saveOnHide()
  lastTick = Date.now()
}
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', saveOnHide)
  document.removeEventListener('visibilitychange', visibilityChanged)
  disposed = true
  clearInterval(timer)
  tick()
  if (!invalid.value && !busy.value) void persist().catch(() => {})
})
</script>

<template>
  <div class="flex h-full min-h-0 flex-col text-(--color-base)">
    <header
      class="flex shrink-0 flex-wrap items-center gap-3 border-b border-(--border-color-base) p-3"
    >
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :disabled="busy"
        @click="back"
        >返回刷题</UButton
      >
      <span
        >{{
          record.mode === 'instant'
            ? '即时反馈分析'
            : submitted
              ? '模拟测试分析'
              : '模拟测试'
        }}
        · {{ formatDuration(record.elapsed) }}</span
      >
      <span class="text-sm text-(--color-base--subtle)">{{
        submitted
          ? record.submittedAt
            ? `交卷于 ${new Date(record.submittedAt).toLocaleString()}`
            : '即时反馈记录'
          : `已答 ${answered} / ${record.questions.length}`
      }}</span>
      <UButton
        v-if="!submitted"
        class="ml-auto"
        :disabled="
          busy || !!error || answered !== record.questions.length || !answered
        "
        @click="submit"
        >交卷并批改</UButton
      >
    </header>
    <p v-if="error" role="alert" class="p-3 text-error">
      {{ error }}
      <UButton color="neutral" variant="ghost" @click="retry">重试</UButton>
    </p>
    <StudySpinner v-if="busy" />
    <template v-else-if="current">
      <div class="flex shrink-0 flex-wrap items-center gap-2 p-3">
        <UButton
          color="neutral"
          variant="outline"
          :disabled="record.index === 0"
          @click="navigate(-1)"
          >上一题</UButton
        >
        <USelect
          v-model="record.index"
          :items="
            record.questions.map((q, index) => ({
              label: `${index + 1}${complete(q) ? ' · 已答' : ' · 未答'}`,
              value: index,
            }))
          "
          aria-label="选择题目"
          @update:model-value="persist().catch(report)"
        />
        <UButton
          color="neutral"
          variant="outline"
          :disabled="record.index === record.questions.length - 1"
          @click="navigate(1)"
          >下一题</UButton
        >
        <span v-if="submitted" class="text-sm">{{
          record.results[current.pid] === null
            ? '请对照参考答案分析'
            : record.results[current.pid]
              ? '回答正确'
              : '回答错误'
        }}</span>
      </div>
      <template v-if="submitted">
        <p class="shrink-0 px-4 pb-2 text-sm">
          本次答案：{{
            choice.length
              ? choice
                  .map((item) => (Array.isArray(item) ? item.join('、') : item))
                  .join('；')
              : '未作答'
          }}
        </p>
        <div class="min-h-0 flex-1">
          <QuestionView
            :key="current.pid"
            :review-question="current"
            :review-answer="choice"
            :review-correct="record.results[current.pid]"
            @back="back"
          />
        </div>
      </template>
      <template v-else>
        <main class="question-render-wrapper min-h-0 flex-1">
          <div class="question-render-questions">
            <div class="question-render-question">
              <p class="mb-3 text-sm text-(--color-base--subtle)">
                {{ current.pid }} ·
                {{ questions.renderQuestionType(current.type) || '' }}
              </p>
              <QuestionContent
                class="question-content"
                :html="current.content"
              />
              <UTextarea
                v-if="current.type === 3 || current.type === 4"
                v-model="text"
                class="mt-4 w-full"
                :rows="current.type === 3 ? 2 : 6"
                aria-label="填写答案"
              />
              <template v-else-if="current.type === 8">
                <div
                  v-for="(sub, index) in current.sub_options"
                  :key="sub.id"
                  class="mt-4"
                >
                  <QuestionContent :html="sub.tg || sub.txt" />
                  <QuestionOptions
                    :options="sub.list || []"
                    :type="1"
                    :choice="(choice[index] || []) as string[]"
                    :answer="[]"
                    @choose="choose($event, index)"
                  />
                </div>
              </template>
              <QuestionOptions
                v-else
                :options="current.options || []"
                :type="current.type"
                :choice="choice as string[]"
                :answer="[]"
                @choose="choose"
              />
            </div>
          </div>
        </main>
        <footer
          class="flex shrink-0 items-center gap-2 border-t border-(--border-color-base) p-3"
        >
          <FontSizeControl /><QuestionShareButton :pid="current.pid" /><span
            class="text-xs text-(--color-base--subtle)"
            >答案自动保存在本机，全部作答后可交卷；离开页面暂停计时。</span
          >
        </footer>
      </template>
    </template>
  </div>
</template>

<style lang="scss" scoped src="@/assets/styles/question_practice.scss"></style>
