import { get, type ApiEnvelope } from '@/api/api'
import { migrateStudyQueue } from './study-changes'
import { getFolderContent } from '@/idb/star_questions.db'
import { getWrongQuestions } from './wrong-questions'
import { studyScope } from '@/idb/idb'
import { getCatalog } from './learning'
import type { ReadingConfig } from './reading-session'
import { randomOrderKey } from '@/utils/randomOrder'

export interface QuestionPageRequest {
  index?: number
  next_pid?: string | null
  prev_pid?: string | null
}
interface ScopedQuestion {
  pid: string
  course: number
  subject: number
  type: number
}

export async function getWrongQuestionPage<T extends ScopedQuestion>(
  config: ReadingConfig & { seed: string },
  request: QuestionPageRequest = {},
) {
  const owner = studyScope()
  await migrateStudyQueue(owner)
  // Retain the legacy folder and sync format. Existing records are already
  // partitioned by these fields, so no destructive data migration is needed.
  let items = (
    config.favorite_only
      ? await getFolderContent('favorite', owner)
      : await getWrongQuestions(owner)
  ).filter(
    (item) =>
      item.course === config.course &&
      item.subject === config.subject &&
      (config.types?.length
        ? config.types.includes(item.type)
        : config.type === -1 || item.type === config.type),
  )
  if (config.categories.length || config.knowledge.length) {
    const allowed = new Set(
      (await getCatalog())
        .filter(
          (item) =>
            item.course === config.course &&
            item.subject === config.subject &&
            (!config.categories.length ||
              config.categories.includes(item.category || '')) &&
            (!config.knowledge.length ||
              config.knowledge.includes(item.knowledge_label || '')),
        )
        .map((item) => item.pid),
    )
    items = items.filter((item) => allowed.has(item.pid))
  }
  items.sort((a, b) => {
    if (config.order === 'random')
      return (
        randomOrderKey(config.seed, a.pid) -
          randomOrderKey(config.seed, b.pid) || a.pid.localeCompare(b.pid)
      )
    const comparison =
      config.sort_column === 'wrong_time'
        ? Number(a.time || 0) - Number(b.time || 0) ||
          a.pid.localeCompare(b.pid, undefined, { numeric: true })
        : a.pid.localeCompare(b.pid, undefined, { numeric: true })
    return config.order === 'desc' ? -comparison : comparison
  })
  const sequence = [...new Set(items.map((item) => item.pid))]
  let start = Math.max(0, (request.index || 1) - 1)
  if (request.next_pid) {
    const cursor = sequence.indexOf(request.next_pid)
    start = cursor < 0 ? 0 : cursor + 1
  } else if (request.prev_pid) {
    const cursor = sequence.indexOf(request.prev_pid)
    start = Math.max(0, cursor - 10)
  }
  const batch = sequence.slice(start, start + 10)
  const questions: (T & { index: number })[] = []
  await Promise.all(
    batch.map(async (pid, index) => {
      const response = await get<ApiEnvelope<T>>(
        `/question/${encodeURIComponent(pid)}`,
      )
      const question = response.data.data
      if (
        !question ||
        question.course !== config.course ||
        question.subject !== config.subject
      )
        return
      questions.push({ ...question, index: start + index + 1 })
    }),
  )
  if (owner !== studyScope()) throw new Error('学习账号已切换')
  return {
    questions: questions.sort((a, b) => a.index - b.index),
    sequence,
    next_pid: start + 10 < sequence.length ? batch.at(-1) || null : null,
    prev_pid: start > 0 ? batch[0] || null : null,
  }
}
