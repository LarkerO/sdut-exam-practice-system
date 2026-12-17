import { studyScope } from '@/idb/idb'
import { getCatalog } from './learning'
import { recordCollection } from './collection-ledger'

export interface ReadingConfig {
  course: number
  subject: number
  type: number
  types?: number[]
  sort_column: string
  order: string
  categories: string[]
  knowledge: string[]
  favorite_only?: boolean
  wrong_only: boolean
  auto_remove_wrong?: boolean
}
export interface ReadingSession extends ReadingConfig {
  seed: string
  pid?: string
  index: number
}

export function readingConfigKey(config: ReadingConfig): string {
  return JSON.stringify([
    config.course,
    config.subject,
    config.types?.length ? config.types : config.type,
    config.sort_column,
    config.order,
    [...config.categories].sort(),
    [...config.knowledge].sort(),
    Boolean(config.wrong_only),
    Boolean(config.favorite_only),
  ])
}

function storageKey(mode: string, course: number, subject: number) {
  return `reading_session_v1:${studyScope()}:${mode}:${course}:${subject}`
}

export function readReadingSession(
  mode: string,
  course: number,
  subject: number,
): ReadingSession | null {
  try {
    const value = JSON.parse(
      localStorage.getItem(storageKey(mode, course, subject)) || 'null',
    )
    if (
      !value ||
      value.course !== course ||
      value.subject !== subject ||
      (value.types !== undefined &&
        (!Array.isArray(value.types) ||
          !value.types.every((type: number) =>
            [0, 1, 2, 3, 4, 8, 10, 11].includes(type),
          ))) ||
      !Array.isArray(value.categories) ||
      !value.categories.every((item: unknown) => typeof item === 'string') ||
      !Array.isArray(value.knowledge) ||
      !value.knowledge.every((item: unknown) => typeof item === 'string') ||
      ![-1, 0, 1, 2, 3, 4, 8, 10, 11].includes(value.type) ||
      !['pid', 'crawl_count', 'wrong_time'].includes(value.sort_column) ||
      !['asc', 'desc', 'random'].includes(value.order) ||
      typeof value.seed !== 'string'
    )
      return null
    return {
      ...value,
      wrong_only: value.wrong_only === true || course === 3,
      auto_remove_wrong: value.auto_remove_wrong === true,
      index: Number.isInteger(value.index) && value.index > 0 ? value.index : 1,
    }
  } catch {
    return null
  }
}

// Legacy wrong folders already contain course/subject. Migrate only the reading
// preference; do not rewrite or duplicate synced wrong answers or progress.
export async function readSubjectReadingSession(
  mode: string,
  course: number,
  subject: number,
): Promise<ReadingSession | null> {
  const saved = readReadingSession(mode, course, subject)
  if (saved) return saved
  const legacy = readReadingSession(mode, 3, -1)
  if (!legacy?.pid) return null
  const owner = studyScope()
  try {
    const question = (await getCatalog()).find(
      (item) => item.pid === legacy.pid,
    )
    if (
      owner !== studyScope() ||
      question?.course !== course ||
      question.subject !== subject
    )
      return null
    const current = readReadingSession(mode, course, subject)
    if (current) return current
    const migrated = { ...legacy, course, subject, wrong_only: true }
    saveReadingSession(mode, migrated)
    return migrated
  } catch {
    return null
  }
}

export function saveReadingSession(mode: string, session: ReadingSession) {
  try {
    const hadPrevious = Object.keys(localStorage).some((key) =>
      key.startsWith(`reading_session_v1:${studyScope()}:`),
    )
    localStorage.setItem(
      storageKey(mode, session.course, session.subject),
      JSON.stringify(session),
    )
    recordCollection('reading', studyScope(), hadPrevious)
  } catch {
    /* Reading remains available when browser storage is full or disabled. */
  }
}
