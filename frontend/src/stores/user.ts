import { createEventId } from '@/utils/uuid'
import { flushCollectionMarks } from '@/services/collection-ledger'
import {
  discardLocalRecords,
  refreshRecordResets,
  applyRecordResets,
  recordHeaders,
  cloudRecordKinds,
  type LocalRecordKind,
  type CloudRecordKind,
  type RecordResets,
} from '@/services/record-maintenance'
import { syncAnnotations } from '@/services/annotations'
import { syncSessions } from '@/services/session-sync'
import { syncMemory } from '@/services/memory'
import { defineStore } from 'pinia'
import { get, post, type ApiEnvelope } from '@/api/api'
import { getUserProgress, type ProgressData } from '@/idb/user_progress.db'
import { getFolderContent, type StarItem } from '@/idb/star_questions.db'
import { studyScope, dbPromise } from '@/idb/idb'
import { getCatalog, saveAttempt, syncAttempts } from '@/services/learning'
import { useAuthStore } from './auth'
import { useQuestionStore } from './question'
import { useNotifyStore } from './notify'
import { withBrowserLock } from '@/utils/browser-lock'
import {
  migrateStudyQueue,
  resetStudyQueueCache,
  acknowledgeChanges,
  changeStudyRecord,
  mergeStudySnapshot,
  pendingChanges,
  recordsChanged,
  type RecordKind,
} from '@/services/study-changes'
export type { ProgressData, StarItem }
export interface StarProgressData {
  folderName: string
  items: StarItem[]
}
export interface UserSettings {
  user_main_profession_subject: number
  auto_sync_data: boolean
  auto_save_progress: boolean
  auto_star_question: boolean
  show_user_stat: boolean
  show_name: string
  [key: string]: number | boolean | string
}
const synchronizing = new Map<string, Promise<void>>()
interface RecordAcknowledgement {
  accepted: string[]
  rejected: string[]
}
async function syncRecords(kind: RecordKind, owner: string) {
  const config = {
    headers: recordHeaders(kind === 'star' ? 'wrong' : kind, owner),
  }
  const failures: unknown[] = []
  const changes = (await pendingChanges(owner)).filter(
    (change) => change.kind === kind,
  )
  for (const remove of [false, true]) {
    const group = changes.filter((change) => change.remove === remove)
    for (let index = 0; index < group.length; index += 1000) {
      if (owner !== studyScope()) return
      const batch = group.slice(index, index + 1000)
      try {
        const response = await post<ApiEnvelope<RecordAcknowledgement>>(
          '/user/' + kind,
          {
            pid: batch.map((change) => change.pid),
            ...(remove ? { type: 'delete' } : {}),
          },
          config,
        )
        const accepted = response.data.data.accepted
        if (!Array.isArray(accepted))
          throw new Error('服务端尚未支持逐项同步确认')
        await acknowledgeChanges(
          owner,
          batch
            .filter((change) => accepted.includes(change.pid))
            .map((change) => change.id),
        )
        if (batch.some((change) => !accepted.includes(change.pid)))
          failures.push(new Error('部分题目未获云端确认，本机记录已保留'))
      } catch (error) {
        failures.push(error)
      }
    }
  }
  if (owner !== studyScope()) return
  const response = await get<ApiEnvelope<ProgressData[]>>(
    '/user/' + kind,
    undefined,
    {
      headers: {
        ...config.headers,
        'Cache-Control': 'no-cache',
      },
    },
  )
  if (owner !== studyScope()) return
  await mergeStudySnapshot(kind, owner, response.data.data)
  if (failures.length) throw failures[0]
}
const defaultSettings = (): UserSettings => ({
  user_main_profession_subject: -1,
  auto_sync_data: true,
  auto_save_progress: true,
  auto_star_question: true,
  show_user_stat: false,
  show_name: 'nick',
})
const emptyProfile = () => ({
  nick: '',
  account_label: '',
  uuid: '',
  profession_main_subject: -1,
  last_login: '',
  reg_date: '',
  permission: 0,
  user_progress: { current: 0, total: 0 },
})

export type UserProfile = ReturnType<typeof emptyProfile>
export const useUserStore = defineStore('user', {
  state: () => ({
    login: { isLogged: false, refreshing: false },
    profile: emptyProfile(),
    setting: defaultSettings(),
    syncState: 'idle' as 'idle' | 'syncing' | 'error',
    lastSynced: 0,
    syncVersion: 0,
  }),
  actions: {
    async withdrawConsent() {
      const owner = await this.prepareRecordClear()
      // Finish best-effort metadata before removing this account's local keys.
      await flushCollectionMarks()
      await withBrowserLock('study-sync:' + owner, async () => {
        if (owner !== studyScope()) throw new Error('账号已切换')
        // Clear locally first: a storage failure must not strand deleted cloud
        // data behind an invalid session with no way to retry the local cleanup.
        await discardLocalRecords(
          [...cloudRecordKinds, 'cache'],
          owner,
        )
        if (owner !== 'guest') {
          await post(
            '/user/consent/withdraw',
            {},
            {
              headers: { 'X-Study-User': owner },
            },
          )
        }
        const db = await dbPromise
        await db.delete('study_sync', owner)
        resetStudyQueueCache(owner)
        for (const key of Object.keys(localStorage)) {
          if (
            key.endsWith(':' + owner) ||
            key.startsWith(`reading_session_v1:${owner}:`)
          )
            localStorage.removeItem(key)
        }
        useAuthStore().clearSession()
      })
      await this.updateProgressCount()
    },
    async prepareRecordClear() {
      const owner = studyScope()
      localStorage.setItem('study_sync_paused:' + owner, 'true')
      this.setting.auto_sync_data = false
      useAuthStore().setUserSetting()
      await Promise.allSettled([...synchronizing.values()])
      return owner
    },
    async clearLocalRecords(kinds: LocalRecordKind[]) {
      if (!kinds.length) throw new Error('请选择需要清除的项目')
      const owner = kinds.some((kind) =>
        cloudRecordKinds.includes(kind as CloudRecordKind),
      )
        ? await this.prepareRecordClear()
        : studyScope()
      await withBrowserLock('study-sync:' + owner, async () => {
        if (owner !== studyScope()) throw new Error('账号已切换')
        await discardLocalRecords(kinds, owner)
      })
      await this.updateProgressCount()
    },
    async clearCloudRecords(kinds: CloudRecordKind[]) {
      if (!this.readLogin() || !kinds.length)
        throw new Error('请登录并选择清理项目')
      const owner = await this.prepareRecordClear()
      await withBrowserLock('study-sync:' + owner, async () => {
        if (owner !== studyScope()) throw new Error('账号已切换')
        const response = await post<ApiEnvelope<{ resets: RecordResets }>>(
          '/user/records/clear',
          { kinds },
          { headers: { 'X-Study-User': owner } },
        )
        await applyRecordResets(owner, response.data.data.resets)
      })
      await this.updateProgressCount()
    },
    defaultSettings,
    emptyProfile,
    setLogin(status = true) {
      this.login.isLogged = status
    },
    readLogin() {
      return this.login.isLogged && Boolean(useAuthStore().readToken())
    },
    async userLogout() {
      try {
        if (useAuthStore().readToken()) await post('/auth/logout', {})
      } catch {
        // Local sign-out must still complete when the connection is unavailable.
      } finally {
        useAuthStore().clearSession()
        await this.updateProgressCount()
      }
    },
    resetProfile() {
      this.profile = emptyProfile()
    },
    async syncAll() {
      if (
        !this.readLogin() ||
        !this.setting.auto_sync_data ||
        localStorage.getItem('study_sync_paused:' + studyScope())
      )
        return
      const owner = studyScope()
      if (synchronizing.has(owner)) return synchronizing.get(owner)
      const revision = this.syncVersion
      const task = withBrowserLock('study-sync:' + owner, async () => {
        if (
          owner !== studyScope() ||
          !this.readLogin() ||
          !this.setting.auto_sync_data ||
          localStorage.getItem('study_sync_paused:' + owner)
        )
          return
        this.syncState = 'syncing'
        try {
          await refreshRecordResets(owner)
          // Each domain restores independently, even if another upload fails.
          const results = await Promise.allSettled([
            syncRecords('progress', owner),
            syncRecords('star', owner),
            syncRecords('favorite', owner),
            syncAttempts(),
            syncSessions(owner, 'attempts'),
            syncSessions(owner, 'reading'),
            syncAnnotations(),
            syncMemory(),
          ])
          if (owner !== studyScope()) return
          await this.updateProgressCount()
          const failure = results.find((result) => result.status === 'rejected')
          if (failure?.status === 'rejected') throw failure.reason
          this.lastSynced = Date.now()
          this.syncState = 'idle'
        } catch {
          if (owner === studyScope()) this.syncState = 'error'
          throw new Error('同步暂未完成，本机记录会在恢复连接后补传')
        }
      }).finally(() => {
        synchronizing.delete(owner)
        if (
          owner === studyScope() &&
          this.syncState !== 'error' &&
          revision !== this.syncVersion
        )
          this.scheduleSync()
      })
      synchronizing.set(owner, task)
      return task
    },
    scheduleSync() {
      this.syncVersion++
      if (this.readLogin() && this.setting.auto_sync_data)
        void this.syncAll().catch(() => {})
    },
    async fetchUserProgress() {
      await this.syncAll()
    },
    async fetchStarProgress() {
      await this.syncAll()
    },
    async isProgress(pid: string) {
      return (await getUserProgress()).some((item) => item.pid === pid)
    },
    getAllProgress() {
      return getUserProgress()
    },
    async isProgressEmpty() {
      return !(await getUserProgress()).length
    },
    async getProgressSubject(course: number, subject: number, type: number) {
      return (await getUserProgress()).filter(
        (item) =>
          item.course === course &&
          (subject === -1 || item.subject === subject) &&
          (type === -1 || item.type === type),
      )
    },
    async addProgress(
      pid: string,
      course: number,
      subject: number,
      type: number,
    ) {
      const owner = studyScope()
      await changeStudyRecord(
        'progress',
        pid,
        { pid, course, subject, type, time: String(Date.now()) },
        owner,
      )
      await this.updateProgressCount()
      this.scheduleSync()
      return true
    },
    async addProgressByArray(pids: string[]) {
      const catalog = await getCatalog()
      for (const pid of new Set(pids)) {
        const question = catalog.find((question) => question.pid === pid)
        if (question)
          await this.addProgress(
            pid,
            question.course,
            question.subject,
            question.type,
          )
      }
      return true
    },
    async deleteProgress(pid: string) {
      const owner = studyScope()
      await changeStudyRecord('progress', pid, undefined, owner)
      await this.updateProgressCount()
      this.scheduleSync()
      return true
    },
    async updateProgressCount() {
      const question = useQuestionStore()
      const owner = studyScope()
      const items = await getUserProgress(owner)
      if (owner !== studyScope()) return
      this.profile.user_progress = {
        current: items.length,
        total: question.getCulturalCount() + question.getProfessionCount(),
      }
    },
    async isStar(pid: string) {
      return (await this.getFolderContent()).some((item) => item.pid === pid)
    },
    async addWrong(pid: string, course: number, subject: number, type: number) {
      const owner = studyScope()
      await changeStudyRecord(
        'star',
        pid,
        { pid, course, subject, type, time: String(Date.now()) },
        owner,
      )
      this.scheduleSync()
    },
    async deleteWrong(pid: string) {
      const owner = studyScope()
      const items = await this.getFolderContent('wrong')
      if (!items.some((item) => item.pid === pid)) return false
      await changeStudyRecord('star', pid, undefined, owner)
      this.scheduleSync()
      return true
    },
    async addStar(pid: string, course: number, subject: number, type: number) {
      const owner = studyScope()
      await changeStudyRecord(
        'favorite',
        pid,
        { pid, course, subject, type, time: String(Date.now()) },
        owner,
      )
      this.scheduleSync()
      return true
    },
    async deleteStar(pid: string) {
      const owner = studyScope()
      await changeStudyRecord('favorite', pid, undefined, owner)
      this.scheduleSync()
      return true
    },
    async getFolderContent(folderName = 'favorite') {
      await migrateStudyQueue()
      return getFolderContent(folderName)
    },
    async getStarSubject(
      course: number,
      subject: number,
      type: number,
      folderName = 'wrong',
    ) {
      return (await getFolderContent(folderName)).filter(
        (item) =>
          item.course === course &&
          (subject === -1 || item.subject === subject) &&
          (type === -1 || item.type === type),
      )
    },
    async recordAttempt(
      question: { pid: string; type: number },
      correct: boolean,
      answer: string[] | string[][],
    ) {
      try {
        await saveAttempt({
          owner: studyScope(),
          event_id: createEventId(),
          pid: question.pid,
          answer,
          self_correct: question.type === 4 ? correct : undefined,
          correct,
          self_assessed: question.type === 4,
          answered_at: Date.now(),
          synced: false,
        })
        this.scheduleSync()
      } catch (error) {
        const name = error instanceof Error ? error.name : ''
        const message =
          name === 'QuotaExceededError'
            ? '本机作答记录未能保存，浏览器存储空间不足'
            : name === 'SecurityError' || name === 'InvalidStateError'
              ? '本机作答记录未能保存，请检查浏览器是否允许本站使用本地数据库'
              : '本机作答记录未能保存，请刷新页面重试；若仍失败，请检查浏览器本地数据库是否可用'
        useNotifyStore().addMessage('failed', message)
      }
    },
  },
})
