import { sessionWriteVersion } from './study-changes'
import { ref } from 'vue'
import { studyScope } from '@/idb/idb'
import { createEventId } from '@/utils/uuid'
import {
  readReadingSession,
  saveReadingSession,
  type ReadingConfig,
  type ReadingSession,
} from './reading-session'

export interface ViewSession {
  owner: string
  revision: string
  id: string
  config: ReadingSession
  startedAt: number
  updatedAt: number
  cloud?: { version: string; local: number }
  elapsed: number
  index: number
  totalQuestions: number
  viewedPids: string[]
}

const MAX_VIEW_SESSIONS = 100
const ORDER_LABELS: Record<string, string> = {
  asc: '正序',
  desc: '倒序',
  random: '乱序',
}

export const viewSessionVersion = ref(0)

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (
      !event.key ||
      event.key.endsWith(':view_history') ||
      event.key.startsWith('reading_local_epoch:')
    ) {
      viewSessionVersion.value++
    }
  })
}

export function bumpViewSessionVersion() {
  viewSessionVersion.value++
}

export function readingWriteVersion(owner = studyScope()): string {
  return localStorage.getItem('reading_local_epoch:' + owner) || '0'
}

function historyStorageKey(owner = studyScope()): string {
  return `reading_session_v1:${owner}:view_history`
}

export function chosenReadingTypes(config: ReadingConfig): number[] {
  return config.types?.length
    ? config.types
    : config.type === -1
      ? []
      : [config.type]
}

export function formatReadingConfigSummary(
  config: ReadingConfig,
  renderQuestionType: (type: number) => string | undefined,
): string {
  const values = chosenReadingTypes(config)
  return [
    config.wrong_only && '只看错题',
    config.wrong_only && config.auto_remove_wrong && '答对后自动移出错题',
    values.length
      ? values.map((value) => renderQuestionType(value)).join('、')
      : '全部题型',
    ORDER_LABELS[config.order],
    ...config.knowledge,
    ...config.categories,
  ]
    .filter(Boolean)
    .join(' · ')
}

function isValidConfig(config: unknown): config is ReadingSession {
  if (!config || typeof config !== 'object') return false
  const value = config as ReadingSession
  return (
    typeof value.course === 'number' &&
    typeof value.subject === 'number' &&
    (value.types === undefined ||
      (Array.isArray(value.types) &&
        value.types.every((type) =>
          [0, 1, 2, 3, 4, 8, 10, 11].includes(type),
        ))) &&
    Array.isArray(value.categories) &&
    value.categories.every((item) => typeof item === 'string') &&
    Array.isArray(value.knowledge) &&
    value.knowledge.every((item) => typeof item === 'string') &&
    [-1, 0, 1, 2, 3, 4, 8, 10, 11].includes(value.type) &&
    ['pid', 'crawl_count', 'wrong_time'].includes(value.sort_column) &&
    ['asc', 'desc', 'random'].includes(value.order) &&
    typeof value.seed === 'string'
  )
}

export function normalizeViewSession(
  raw: unknown,
  owner: string,
): ViewSession | null {
  if (!raw || typeof raw !== 'object') return null
  const value = raw as Partial<ViewSession>
  if (
    value.owner !== owner ||
    typeof value.id !== 'string' ||
    !value.id ||
    !isValidConfig(value.config)
  )
    return null
  const startedAt =
    typeof value.startedAt === 'number' && Number.isFinite(value.startedAt)
      ? value.startedAt
      : Date.now()
  const updatedAt =
    typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
      ? value.updatedAt
      : startedAt
  const elapsed =
    typeof value.elapsed === 'number' &&
    Number.isFinite(value.elapsed) &&
    value.elapsed >= 0
      ? value.elapsed
      : 0
  const index =
    typeof value.index === 'number' &&
    Number.isInteger(value.index) &&
    value.index > 0
      ? value.index
      : value.config.index > 0
        ? value.config.index
        : 1
  const totalQuestions =
    typeof value.totalQuestions === 'number' &&
    Number.isInteger(value.totalQuestions) &&
    value.totalQuestions >= 0
      ? value.totalQuestions
      : 0
  const viewedPids = Array.isArray(value.viewedPids)
    ? [
        ...new Set(
          value.viewedPids.filter(
            (pid): pid is string => typeof pid === 'string' && pid.length > 0,
          ),
        ),
      ]
    : value.config.pid
      ? [value.config.pid]
      : []

  return {
    owner,
    revision:
      typeof value.revision === 'string'
        ? value.revision
        : readingWriteVersion(owner),
    id: value.id,
    config: {
      ...value.config,
      categories: [...value.config.categories],
      knowledge: [...value.config.knowledge],
      wrong_only: Boolean(value.config.wrong_only),
      auto_remove_wrong: Boolean(value.config.auto_remove_wrong),
      index,
    },
    startedAt,
    updatedAt,
    cloud: value.cloud,
    elapsed,
    index,
    totalQuestions,
    viewedPids,
  }
}

function migrateLegacyViewSessions(owner: string): ViewSession[] {
  const prefix = `reading_session_v1:${owner}:view:`
  const revision = readingWriteVersion(owner)
  const now = Date.now()
  const migrated: ViewSession[] = []
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue
      const suffix = key.slice(prefix.length)
      const parts = suffix.split(':')
      if (parts.length !== 2) continue
      const course = Number(parts[0])
      const subject = Number(parts[1])
      if (!Number.isInteger(course) || !Number.isInteger(subject)) continue
      const saved = readReadingSession('view', course, subject)
      if (!saved?.pid || saved.favorite_only) continue
      migrated.push({
        owner,
        revision,
        id: saved.seed || createEventId(),
        config: {
          ...saved,
          categories: [...saved.categories],
          knowledge: [...saved.knowledge],
        },
        startedAt: now,
        updatedAt: now,
        elapsed: 0,
        index: saved.index || 1,
        totalQuestions: 0,
        viewedPids: [saved.pid],
      })
    }
    if (migrated.length) {
      localStorage.setItem(historyStorageKey(owner), JSON.stringify(migrated))
    }
  } catch {
    /* Storage read/write failure leaves migrated list best-effort. */
  }
  return migrated
}

function readRawList(owner: string): ViewSession[] {
  try {
    const raw = localStorage.getItem(historyStorageKey(owner))
    if (raw === null) return migrateLegacyViewSessions(owner)
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => normalizeViewSession(item, owner))
      .filter((item): item is ViewSession => item !== null)
      .sort((a, b) => b.updatedAt - a.updatedAt)
  } catch {
    return []
  }
}

export function getViewSessions(owner = studyScope()): ViewSession[] {
  return readRawList(owner)
}

// Cloud imports must not replace the device's active reading preferences.
export function storeViewHistory(owner: string, records: ViewSession[]) {
  const recent = records
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_VIEW_SESSIONS)
  localStorage.setItem(historyStorageKey(owner), JSON.stringify(recent))
  bumpViewSessionVersion()
}

export function newViewSession(config: ReadingSession): ViewSession {
  const owner = studyScope()
  const now = Date.now()
  return {
    owner,
    revision: readingWriteVersion(owner),
    id: createEventId(),
    config: {
      ...config,
      categories: [...config.categories],
      knowledge: [...config.knowledge],
    },
    startedAt: now,
    updatedAt: now,
    elapsed: 0,
    index: config.index || 1,
    totalQuestions: 0,
    viewedPids: config.pid ? [config.pid] : [],
  }
}

const lastSavedPosition = new WeakMap<ViewSession, string | undefined>()

export function saveViewSession(session: ViewSession): boolean {
  const owner = studyScope()
  if (
    session.owner !== owner ||
    session.revision !== readingWriteVersion(owner) ||
    session.config.favorite_only
  ) {
    return false
  }
  const normalized = normalizeViewSession(session, owner)
  if (!normalized) return false
  try {
    const records = readRawList(owner)
    const previous = records.find((item) => item.id === normalized.id)
    if (previous) {
      // Ignore a stale timer tick after another device moved this session.
      if (
        lastSavedPosition.has(session) &&
        lastSavedPosition.get(session) === normalized.config.pid &&
        previous.config.pid !== normalized.config.pid
      )
        return false
      normalized.cloud = previous.cloud
      normalized.updatedAt = Math.max(
        previous.updatedAt + 1,
        normalized.updatedAt,
      )
      normalized.viewedPids = [
        ...new Set([...previous.viewedPids, ...normalized.viewedPids]),
      ]
      normalized.elapsed = Math.max(previous.elapsed, normalized.elapsed)
      if (
        normalized.cloud?.local === previous.updatedAt &&
        normalized.config.pid === previous.config.pid &&
        normalized.viewedPids.length === previous.viewedPids.length
      )
        normalized.cloud.local = normalized.updatedAt
    }
    const existing = records.filter((item) => item.id !== normalized.id)
    storeViewHistory(owner, [normalized, ...existing])
    lastSavedPosition.set(session, normalized.config.pid)
    saveReadingSession('view', normalized.config)
    if (previous?.config.pid !== normalized.config.pid || !previous)
      sessionWriteVersion.value++
    return true
  } catch {
    return false
  }
}
