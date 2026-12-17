import { computed, onBeforeUnmount, ref } from 'vue'
import type { Submission, SubmissionDetail } from '@sdut/oj-contracts'
import { createEventId } from '@/utils/uuid'
import {
  createOjSubmission,
  deleteOjSubmission,
  extractOjError,
  fetchOjProblemHistory,
  fetchOjSubmission,
  isCanceledError,
} from './oj'

const POLL_DELAYS = [800, 1200, 1800, 2500]
const MAX_POLL_ERRORS = 5

export function isTerminalStatus(status: Submission['status']): boolean {
  return status === 'finished' || status === 'failed' || status === 'cancelled'
}

export interface UseOjSubmissionOptions {
  onPendingChange?: (submissionId: string | null) => void
  onGraded?: (submission: SubmissionDetail) => void
}

export function useOjSubmission(options: UseOjSubmissionOptions = {}) {
  const current = ref<SubmissionDetail | null>(null)
  const history = ref<Submission[]>([])
  const historyLoading = ref(false)
  const submitting = ref(false)
  const polling = ref(false)
  const error = ref('')

  let epoch = 0
  let pollTimer: ReturnType<typeof setTimeout> | null = null
  let controller: AbortController | null = null
  let reportedGradedId: string | null = null
  // Reuse the same requestId when retrying an unacknowledged identical payload.
  let pendingRetry: {
    key: string
    requestId: string
  } | null = null

  const busy = computed(() => submitting.value || polling.value)

  function stopPolling() {
    if (pollTimer !== null) {
      clearTimeout(pollTimer)
      pollTimer = null
    }
    polling.value = false
  }

  function reset() {
    epoch += 1
    stopPolling()
    controller?.abort()
    controller = null
    submitting.value = false
    current.value = null
    history.value = []
    historyLoading.value = false
    error.value = ''
    reportedGradedId = null
    pendingRetry = null
  }

  function nextController(): AbortController {
    controller?.abort()
    controller = new AbortController()
    return controller
  }

  function notifyIfGraded(submission: SubmissionDetail) {
    if (
      submission.mode === 'submit' &&
      submission.status === 'finished' &&
      submission.verdict &&
      submission.verdict !== 'SE' &&
      reportedGradedId !== submission.submissionId
    ) {
      reportedGradedId = submission.submissionId
      options.onGraded?.(submission)
    }
  }

  async function loadHistory(questionCode: string) {
    const token = epoch
    historyLoading.value = true
    try {
      const rows = await fetchOjProblemHistory(questionCode)
      if (token !== epoch) return
      history.value = rows
    } catch (cause) {
      if (token !== epoch || isCanceledError(cause)) return
    } finally {
      if (token === epoch) historyLoading.value = false
    }
  }

  function startPolling(
    submissionId: string,
    questionCode: string,
    token: number,
  ) {
    stopPolling()
    polling.value = true
    let attempt = 0
    let consecutiveErrors = 0

    const tick = async () => {
      if (token !== epoch) return
      const ctrl = nextController()
      try {
        const detail = await fetchOjSubmission(submissionId, ctrl.signal)
        if (token !== epoch) return
        consecutiveErrors = 0
        current.value = detail
        error.value = ''
        if (isTerminalStatus(detail.status)) {
          stopPolling()
          options.onPendingChange?.(null)
          notifyIfGraded(detail)
          void loadHistory(questionCode)
          return
        }
        const delay = POLL_DELAYS[Math.min(attempt, POLL_DELAYS.length - 1)]
        attempt += 1
        pollTimer = setTimeout(() => void tick(), delay)
      } catch (cause) {
        if (token !== epoch || isCanceledError(cause)) return
        consecutiveErrors += 1
        if (consecutiveErrors >= MAX_POLL_ERRORS) {
          stopPolling()
          error.value =
            extractOjError(cause, '查询判题结果失败') + '（可刷新页面恢复）'
          return
        }
        const delay = POLL_DELAYS[Math.min(attempt + 1, POLL_DELAYS.length - 1)]
        attempt += 1
        pollTimer = setTimeout(() => void tick(), delay)
      }
    }

    const initialDelay = POLL_DELAYS[0]
    pollTimer = setTimeout(() => void tick(), initialDelay)
  }

  async function execute(
    questionCode: string,
    mode: 'run' | 'submit',
    sourceCode: string,
    examSessionId?: string,
  ): Promise<boolean> {
    if (submitting.value || polling.value) return false
    const payloadKey = `${questionCode}\0${mode}\0${examSessionId || ''}\0${sourceCode}`
    const requestId =
      pendingRetry && pendingRetry.key === payloadKey
        ? pendingRetry.requestId
        : createEventId()
    pendingRetry = { key: payloadKey, requestId }

    const token = epoch
    const ctrl = nextController()
    submitting.value = true
    error.value = ''
    try {
      const detail = await createOjSubmission(
        {
          requestId,
          questionCode,
          mode,
          sourceCode,
          ...(examSessionId ? { examSessionId } : {}),
        },
        ctrl.signal,
      )
      if (token !== epoch) return false
      pendingRetry = null
      current.value = detail
      if (isTerminalStatus(detail.status)) {
        options.onPendingChange?.(null)
        notifyIfGraded(detail)
        void loadHistory(questionCode)
      } else {
        options.onPendingChange?.(detail.submissionId)
        startPolling(detail.submissionId, questionCode, token)
      }
      return true
    } catch (cause) {
      if (token !== epoch || isCanceledError(cause)) return false
      error.value = extractOjError(cause, '提交失败，请稍后重试')
      return false
    } finally {
      if (token === epoch) submitting.value = false
    }
  }

  async function resume(submissionId: string, questionCode: string) {
    const token = epoch
    const ctrl = nextController()
    try {
      const detail = await fetchOjSubmission(submissionId, ctrl.signal)
      if (token !== epoch) return
      if (detail.questionCode !== questionCode) {
        options.onPendingChange?.(null)
        return
      }
      current.value = detail
      if (isTerminalStatus(detail.status)) {
        options.onPendingChange?.(null)
        notifyIfGraded(detail)
      } else {
        startPolling(detail.submissionId, questionCode, token)
      }
    } catch (cause) {
      if (token !== epoch || isCanceledError(cause)) return
      options.onPendingChange?.(null)
    }
  }

  async function inspect(submissionId: string): Promise<SubmissionDetail | null> {
    const token = epoch
    try {
      const detail = await fetchOjSubmission(submissionId)
      if (token !== epoch) return null
      current.value = detail
      error.value = ''
      return detail
    } catch (cause) {
      if (token !== epoch || isCanceledError(cause)) return null
      error.value = extractOjError(cause, '加载提交详情失败')
      return null
    }
  }

  async function remove(submissionId: string): Promise<boolean> {
    const token = epoch
    try {
      await deleteOjSubmission(submissionId)
      if (token !== epoch) return false
      history.value = history.value.filter(
        (item) => item.submissionId !== submissionId,
      )
      if (current.value?.submissionId === submissionId) {
        current.value = null
      }
      error.value = ''
      return true
    } catch (cause) {
      if (token !== epoch || isCanceledError(cause)) return false
      error.value = extractOjError(cause, '删除提交记录失败')
      return false
    }
  }

  onBeforeUnmount(() => {
    reset()
  })

  return {
    current,
    history,
    historyLoading,
    submitting,
    polling,
    busy,
    error,
    reset,
    execute,
    resume,
    inspect,
    remove,
    loadHistory,
  }
}
