import axios from 'axios'
import type {
  ExamBatchSubmitInput,
  ExamSessionSummary,
  OjClearResult,
  OjStatus,
  OjSummary,
  PublicProblem,
  Submission,
  SubmissionDetail,
  SubmissionInput,
} from '@sdut/oj-contracts'
import { del, get, post, type ApiEnvelope } from '@/api/api'
import { recordHeaders } from './record-maintenance'

export function extractOjError(error: unknown, fallback = '请求失败，请稍后重试'): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ERR_CANCELED') return ''
    const status = error.response?.status
    const data = error.response?.data as
      | { data?: { message?: string; type?: string }; message?: string }
      | undefined
    const message = data?.data?.message || data?.message
    if (typeof message === 'string' && message.trim()) return message.trim()
    if (status === 401) return '请先登录后再运行或提交代码'
    if (status === 404) return '题目尚未开放'
    if (status === 409) return '提交状态冲突，请重试'
    if (status === 429) return '提交过于频繁，请稍后再试'
    if (status === 503) return '判题服务暂不可用'
    if (!error.response) return '网络连接失败，请检查网络后重试'
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim()
  }
  return fallback
}

export function isCanceledError(error: unknown): boolean {
  return (
    axios.isAxiosError(error) && error.code === 'ERR_CANCELED'
  ) || (error instanceof DOMException && error.name === 'AbortError')
}

export async function fetchOjStatus(signal?: AbortSignal): Promise<OjStatus> {
  const response = await get<ApiEnvelope<OjStatus>>('/oj/status', undefined, {
    signal,
  })
  return response.data.data
}

export async function fetchOjProblem(
  code: string,
  signal?: AbortSignal,
): Promise<PublicProblem> {
  const response = await get<ApiEnvelope<PublicProblem>>(
    `/oj/problems/${encodeURIComponent(code)}`,
    undefined,
    { signal },
  )
  return response.data.data
}

export async function createOjSubmission(
  input: SubmissionInput,
  signal?: AbortSignal,
): Promise<SubmissionDetail> {
  const response = await post<ApiEnvelope<SubmissionDetail>>(
    '/oj/submissions',
    input,
    {
      headers: recordHeaders('attempts'),
      signal,
    },
  )
  return response.data.data
}

export async function fetchOjSubmission(
  id: string,
  signal?: AbortSignal,
): Promise<SubmissionDetail> {
  const response = await get<ApiEnvelope<SubmissionDetail>>(
    `/oj/submissions/${encodeURIComponent(id)}`,
    undefined,
    { signal },
  )
  return response.data.data
}

export async function fetchOjProblemHistory(
  code: string,
  signal?: AbortSignal,
): Promise<Submission[]> {
  const response = await get<ApiEnvelope<Submission[]>>(
    `/oj/problems/${encodeURIComponent(code)}/history`,
    undefined,
    { signal },
  )
  return response.data.data
}

export async function fetchOjSummary(signal?: AbortSignal): Promise<OjSummary> {
  const response = await get<ApiEnvelope<OjSummary>>(
    '/oj/submissions/summary',
    undefined,
    { signal },
  )
  return response.data.data
}

export async function deleteOjSubmission(
  id: string,
): Promise<{ deleted: boolean }> {
  const response = await del<ApiEnvelope<{ deleted: boolean }>>(
    `/oj/submissions/${encodeURIComponent(id)}`,
  )
  return response.data.data
}

export async function clearOjSubmissions(): Promise<OjClearResult> {
  const response = await del<ApiEnvelope<OjClearResult>>('/oj/submissions')
  return response.data.data
}

export async function batchSubmitOjExam(
  sessionId: string,
  body: ExamBatchSubmitInput,
  signal?: AbortSignal,
): Promise<ExamSessionSummary> {
  const response = await post<ApiEnvelope<ExamSessionSummary>>(
    `/oj/exams/${encodeURIComponent(sessionId)}/batch-submit`,
    body,
    {
      headers: recordHeaders('attempts'),
      signal,
    },
  )
  return response.data.data
}

export async function fetchOjExamSummary(
  sessionId: string,
  signal?: AbortSignal,
): Promise<ExamSessionSummary> {
  const response = await get<ApiEnvelope<ExamSessionSummary>>(
    `/oj/exams/${encodeURIComponent(sessionId)}/summary`,
    undefined,
    { signal },
  )
  return response.data.data
}

export async function requeueOjExamSe(
  sessionId: string,
  signal?: AbortSignal,
): Promise<ExamSessionSummary> {
  const response = await post<ApiEnvelope<ExamSessionSummary>>(
    `/oj/exams/${encodeURIComponent(sessionId)}/requeue-se`,
    {},
    { signal },
  )
  return response.data.data
}
