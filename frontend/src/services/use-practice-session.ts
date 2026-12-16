import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { get, type ApiEnvelope } from '@/api/api'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import {
  practiceWriteVersion,
  submitPracticeSession,
  createPracticeWriter,
  type PracticeSession,
  type SessionQuestion,
} from '@/services/practice-sessions'
import { getWrongQuestionPage } from '@/services/wrong-question-page'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'
import {
  preparingReload,
  databaseReloadRequired,
} from '@/services/local-writes'

export function usePracticeSession(
  session: PracticeSession | undefined,
  onBack: () => void,
  reviewOnly = false,
) {
  const record = ref<PracticeSession>(
    session ? JSON.parse(JSON.stringify(session)) : undefined,
  )
  const user = useUserStore()
  const busy = ref(Boolean(session))
  const error = ref('')
  const current = computed(() => record.value?.questions[record.value.index])
  const submitted = computed(
    () =>
      reviewOnly ||
      Boolean(record.value?.submittedAt) ||
      record.value?.mode === 'instant',
  )
  const invalid = computed(() => {
    void studyRecordVersion.value
    return (
      Boolean(record.value) &&
      (record.value.owner !== studyScope() ||
        record.value.revision !== practiceWriteVersion(record.value.owner) ||
        preparingReload.value ||
        databaseReloadRequired.value)
    )
  })
  const answered = computed(
    () => (record.value?.questions || []).filter((q) => complete(q)).length,
  )
  let timer: ReturnType<typeof setInterval>
  let lastTick = Date.now()
  let disposed = false
  const notify = useNotifyStore()
  const save = createPracticeWriter(record.value, () =>
    notify.addMessage('success', '其他页面已更新记录，本页进度已另存为副本'),
  )
  let writes = Promise.resolve()
  function persist() {
    if (reviewOnly) return Promise.resolve()
    writes = save(record.value).then(() => {
      if (!disposed && record.value?.questions.length) error.value = ''
    })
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
    if (
      record.value &&
      !submitted.value &&
      !busy.value &&
      !invalid.value &&
      !document.hidden
    )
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
        let order: string[] | undefined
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
          const expected = (order ??= page.sequence)
          if (
            expected.length !== page.sequence.length ||
            page.questions.some((q) => expected[q.index - 1] !== q.pid)
          )
            throw new Error('加载期间题目顺序发生变化，请重试')
          total = page.sequence.length
          for (const q of page.questions) items.set(q.index, q)
          const next =
            Math.max(index, ...page.questions.map((q) => q.index)) + 1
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
      if (
        reviewOnly &&
        !record.value.submittedAt &&
        record.value.mode === 'mock'
      )
        gradeAnswers()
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
  function gradeAnswers() {
    for (const q of record.value.questions) {
      if (!complete(q)) continue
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
  }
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
      gradeAnswers()
      record.value.submittedAt = Date.now()
      record.value.index = 0
      await writes.catch(() => {})
      await submitPracticeSession(record.value)
      if (
        record.value.config.wrong_only &&
        record.value.config.auto_remove_wrong
      ) {
        const solvedPids = record.value.questions
          .filter((q) => record.value.results[q.pid] === true)
          .map((q) => q.pid)
        for (const pid of solvedPids) {
          await user.deleteWrong(pid).catch(() => {})
        }
      }
      user.scheduleSync()
    } catch (cause) {
      record.value.submittedAt = undefined
      report(cause)
    } finally {
      busy.value = false
    }
  }
  function setIndex(index: number) {
    record.value.index = index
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
      onBack()
    } catch (cause) {
      report(cause)
    }
  }
  watch(invalid, (value) => {
    if (value) onBack()
  })
  onMounted(async () => {
    if (!session) return
    await load()
    if (disposed) return
    window.addEventListener('pagehide', saveOnHide)
    document.addEventListener('visibilitychange', visibilityChanged)
    timer = setInterval(() => {
      tick()
      if (
        record.value?.questions.length &&
        !submitted.value &&
        !busy.value &&
        !invalid.value
      )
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
    if (session && !invalid.value && !busy.value) void persist().catch(() => {})
  })

  return {
    record,
    busy,
    error,
    submitted,
    invalid,
    answered,
    update,
    complete,
    setIndex,
    submit,
    retry,
    back,
  }
}
