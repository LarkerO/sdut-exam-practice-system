import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import type { ExamBatchItem, ExamSessionSummary } from '@sdut/oj-contracts'
import { get, type ApiEnvelope } from '@/api/api'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import { createEventId } from '@/utils/uuid'
import {
  batchSubmitOjExam,
  extractOjError,
  fetchOjExamSummary,
  requeueOjExamSe,
} from '@/services/oj'
import {
  practiceWriteVersion,
  submitPracticeSession,
  createPracticeWriter,
  type PracticeSession,
  type SessionQuestion,
} from '@/services/practice-sessions'
import { getWrongQuestionPage } from '@/services/wrong-question-page'
import { useQuestionStore } from '@/stores/question'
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
  const questionStore = useQuestionStore()
  const busy = ref(Boolean(session))
  const error = ref('')
  const ojExamSummary = ref<ExamSessionSummary | null>(null)
  const ojSummaryLoading = ref(false)
  const ojPendingCount = computed(() => ojExamSummary.value?.pendingCount ?? 0)
  const ojFailedSystemCount = computed(
    () => ojExamSummary.value?.failedSystemCount ?? 0,
  )
  let ojPollTimer: ReturnType<typeof setTimeout> | null = null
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
  function isOj(q: SessionQuestion) {
    return q.type === 10 || q.type === 11
  }
  function updateOjCode(pid: string, code: string) {
    if (!record.value || submitted.value || invalid.value) return
    const prev = record.value.answers[pid]?.[0]
    if (prev === code) return
    record.value.answers[pid] = code ? [code] : []
    void persist().catch(report)
  }
  // Mock exams allow repeated OJ submissions and keep the highest score (AC > anything else).
  function applyOjResult(pid: string, correct: boolean | null) {
    if (!record.value || invalid.value) return
    const prev = record.value.results[pid]
    if (prev === true) return
    if (correct === null && prev === false) return
    if (prev === correct) return
    record.value.results[pid] = correct
    void persist().catch(() => {})
  }
  function stopOjPolling() {
    if (ojPollTimer !== null) {
      clearTimeout(ojPollTimer)
      ojPollTimer = null
    }
  }
  function syncSummaryToResults(summary: ExamSessionSummary) {
    if (!record.value) return
    const byCode = new Map(summary.questions.map((q) => [q.questionCode, q]))
    let changed = false
    for (const q of record.value.questions) {
      if (!isOj(q) || !q.unique_code) continue
      const info = byCode.get(q.unique_code)
      if (!info) continue
      const next: boolean | null = info.passed
        ? true
        : info.pending > 0 || info.failedSystem > 0
          ? null
          : false
      const prev = record.value.results[q.pid]
      if (prev === true && !info.passed) continue
      if (prev !== next) {
        record.value.results[q.pid] = next
        changed = true
      }
    }
    if (changed && !reviewOnly && !invalid.value) {
      void persist().catch(() => {})
    }
  }
  async function refreshOjExamSummary(schedule = true) {
    if (
      disposed ||
      !record.value ||
      record.value.mode !== 'mock' ||
      studyScope() === 'guest' ||
      !localStorage.getItem('token') ||
      !record.value.questions.some(isOj)
    )
      return
    stopOjPolling()
    ojSummaryLoading.value = true
    try {
      const summary = await fetchOjExamSummary(record.value.id)
      if (disposed) return
      ojExamSummary.value = summary
      syncSummaryToResults(summary)
      if (schedule && summary.pendingCount > 0) {
        ojPollTimer = setTimeout(() => void refreshOjExamSummary(true), 2000)
      }
    } catch {
      /* Preserve current results when summary fetch fails transiently. */
    } finally {
      if (!disposed) ojSummaryLoading.value = false
    }
  }
  async function requeueOjSe() {
    if (!record.value || record.value.mode !== 'mock') return
    ojSummaryLoading.value = true
    try {
      const summary = await requeueOjExamSe(record.value.id)
      if (disposed) return
      ojExamSummary.value = summary
      syncSummaryToResults(summary)
      notify.addMessage('success', '已将异常 (SE) 题目重新加入判题队列')
      if (summary.pendingCount > 0) {
        ojPollTimer = setTimeout(() => void refreshOjExamSummary(true), 2000)
      }
    } catch (cause) {
      notify.addMessage('failed', extractOjError(cause, '重新判题失败，请重试'))
    } finally {
      if (!disposed) ojSummaryLoading.value = false
    }
  }
  function complete(q: SessionQuestion) {
    if (isOj(q)) {
      if (record.value.results[q.pid] === true) return true
      const code = record.value.answers[q.pid]?.[0]
      return typeof code === 'string' && code.trim().length > 0
    }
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
        if (record.value.examBlueprint) {
          const picked: SessionQuestion[] = []
          const points: Record<string, number> = {}
          const seen = new Set<string>()
          for (const section of record.value.examBlueprint.sections) {
            const sectionItems: SessionQuestion[] = []
            let total = 1
            for (
              let index = 1;
              index <= total && sectionItems.length < section.count;

            ) {
              const page = (
                await get<
                  ApiEnvelope<{
                    questions: SessionQuestion[]
                    sequence: string[]
                  }>
                >('/question/practice', {
                  course: config.course,
                  subject: config.subject,
                  type: section.type,
                  sort_column: 'pid',
                  order: 'random',
                  random_seed: `${config.seed}:${section.type}`,
                  categories: '',
                  knowledge: '',
                  index,
                })
              ).data.data
              if (disposed || invalid.value) return
              total = page.sequence.length
              if (!page.questions.length) break
              for (const q of page.questions) {
                if (sectionItems.length >= section.count) break
                if (seen.has(q.pid)) continue
                seen.add(q.pid)
                sectionItems.push(q)
              }
              index =
                Math.max(index, ...page.questions.map((q) => q.index)) + 1
            }
            if (sectionItems.length < section.count) {
              const label =
                questionStore.renderQuestionType(section.type) ||
                `题型 ${section.type}`
              throw new Error(
                `题库中「${label}」不足 ${section.count} 道（当前仅 ${sectionItems.length} 道），请确认对应题型已导入并启用`,
              )
            }
            for (const q of sectionItems) {
              points[q.pid] = section.points
              picked.push({ ...q, index: picked.length + 1 })
            }
          }
          record.value.questions = picked
          record.value.questionPoints = points
        } else {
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
                      types: undefined,
                      type: config.types?.join(',') || config.type,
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
      if (isOj(q)) {
        // Keep highest already-recorded OJ result (AC stays true); otherwise null until judged.
        if (record.value.results[q.pid] !== true && record.value.results[q.pid] !== false) {
          record.value.results[q.pid] = null
        }
        continue
      }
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
      const ojQuestions = record.value.questions.filter(isOj)
      if (ojQuestions.length) {
        if (studyScope() === 'guest' || !localStorage.getItem('token')) {
          throw new Error('试卷包含在线编程题，请先登录后再交卷')
        }
        if (!navigator.onLine) {
          throw new Error('当前处于离线状态，联网后方可提交包含编程题的试卷')
        }
        const batchIds = (record.value.ojBatchRequestIds ??= {})
        const items: ExamBatchItem[] = []
        for (const q of ojQuestions) {
          if (record.value.results[q.pid] === true) continue
          const code = record.value.answers[q.pid]?.[0]
          if (typeof code !== 'string' || !code.trim() || !q.unique_code) continue
          const reqId = (batchIds[q.pid] ??= createEventId())
          items.push({
            requestId: reqId,
            questionCode: q.unique_code,
            sourceCode: code,
          })
        }
        await persist()
        if (items.length) {
          const summary = await batchSubmitOjExam(record.value.id, { items })
          ojExamSummary.value = summary
          syncSummaryToResults(summary)
        }
      }
      gradeAnswers()
      record.value.submittedAt = Date.now()
      record.value.index = 0
      await writes.catch(() => {})
      await submitPracticeSession(record.value)
      if (ojQuestions.length) {
        void refreshOjExamSummary(true)
      }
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
    if (record.value?.mode === 'mock' && record.value.questions.some(isOj)) {
      void refreshOjExamSummary(true)
    }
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
    stopOjPolling()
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
    updateOjCode,
    applyOjResult,
    ojExamSummary,
    ojPendingCount,
    ojFailedSystemCount,
    ojSummaryLoading,
    refreshOjExamSummary,
    requeueOjSe,
  }
}
