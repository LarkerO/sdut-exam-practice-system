import { createEventId } from '@/utils/uuid'
import { syncAnnotations } from '@/services/annotations'
import { defineStore } from 'pinia'
import { get, post, type ApiEnvelope } from '@/api/api'
import {
  getUserProgress,
  setUserProgress,
  type ProgressData,
} from '@/idb/user_progress.db'
import {
  setStarProgress,
  getFolderContent,
  type StarItem,
} from '@/idb/star_questions.db'
import { studyScope, dbPromise } from '@/idb/idb'
import { getCatalog, saveAttempt, syncAttempts } from '@/services/learning'
import { useAuthStore } from './auth'
import { useQuestionStore } from './question'
import { useNotifyStore } from './notify'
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
interface PendingChange {
  id: string
  kind: 'progress' | 'star'
  pid: string
  remove: boolean
}
const pendingKey = (owner = studyScope()) => 'study_pending:' + owner
const pending = (owner = studyScope()): PendingChange[] =>
  JSON.parse(localStorage.getItem(pendingKey(owner)) || '[]')
const queue = (
  kind: PendingChange['kind'],
  pid: string,
  remove: boolean,
  owner = studyScope(),
) => {
  localStorage.setItem(
    pendingKey(owner),
    JSON.stringify([
      ...pending(owner).filter(
        (change) => change.kind !== kind || change.pid !== pid,
      ),
      { id: createEventId(), kind, pid, remove },
    ]),
  )
}
const synchronizing = new Map<string, Promise<void>>()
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
    async clearLocalRecords() {
      localStorage.setItem('study_sync_paused:' + studyScope(), 'true')
      this.setting.auto_sync_data = false
      useAuthStore().setUserSetting()
      await Promise.allSettled([...synchronizing.values()])
      const db = await dbPromise
      const tx = db.transaction(
        ['user_progress', 'star_questions', 'practice_attempts', 'questions'],
        'readwrite',
      )
      for (const store of [
        'user_progress',
        'star_questions',
        'practice_attempts',
        'questions',
      ])
        await tx.objectStore(store).clear()
      await tx.done
      for (const key of Object.keys(localStorage)) {
        if (
          key.startsWith('study_pending:') ||
          key.startsWith('recitation_annotations:') ||
          [
            'question_catalog',
            'user_setting',
            'view_user_setting',
            'view_render_mode',
          ].includes(key)
        )
          localStorage.removeItem(key)
      }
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
      if (!this.readLogin() || !this.setting.auto_sync_data) return
      const owner = studyScope()
      if (synchronizing.has(owner)) return synchronizing.get(owner)
      const identityConfig = { headers: { 'X-Study-User': owner } }
      const revision = this.syncVersion
      const task = (async () => {
        this.syncState = 'syncing'
        try {
          while (pending().length) {
            if (owner !== studyScope()) return
            const changes = pending()
            for (const kind of ['progress', 'star'] as const)
              for (const remove of [false, true]) {
                const group = changes.filter(
                  (change) => change.kind === kind && change.remove === remove,
                )
                for (let index = 0; index < group.length; index += 1000) {
                  const batch = group.slice(index, index + 1000)
                  await post(
                    '/user/' + kind,
                    {
                      pid: batch.map((change) => change.pid),
                      ...(remove ? { type: 'delete' } : {}),
                    },
                    identityConfig,
                  )
                  if (owner !== studyScope()) return
                  const sent = new Set(batch.map((change) => change.id))
                  localStorage.setItem(
                    pendingKey(),
                    JSON.stringify(
                      pending().filter((change) => !sent.has(change.id)),
                    ),
                  )
                }
              }
          }
          await syncAttempts()
          await syncAnnotations()
          const [progress, stars] = await Promise.all([
            get<ApiEnvelope<ProgressData[]>>(
              '/user/progress',
              undefined,
              identityConfig,
            ),
            get<ApiEnvelope<StarItem[]>>(
              '/user/star',
              undefined,
              identityConfig,
            ),
          ])
          if (owner !== studyScope()) return
          // Don't overwrite edits made while the network requests were in flight.
          const localProgress = await getUserProgress()
          const localStars = await getFolderContent()
          const overlay = <T extends { pid: string }>(
            remote: T[],
            local: T[],
            kind: PendingChange['kind'],
          ) => {
            const items = new Map(remote.map((item) => [item.pid, item]))
            for (const change of pending().filter(
              (item) => item.kind === kind,
            )) {
              if (change.remove) items.delete(change.pid)
              else {
                const item = local.find((item) => item.pid === change.pid)
                if (item) items.set(item.pid, item)
              }
            }
            return [...items.values()]
          }
          await setUserProgress(
            overlay(progress.data.data, localProgress, 'progress'),
            owner,
          )
          await setStarProgress(
            {
              folderName: 'wrong',
              items: overlay(stars.data.data, localStars, 'star'),
            },
            owner,
          )
          await this.updateProgressCount()
          this.lastSynced = Date.now()
          this.syncState = 'idle'
        } catch {
          if (owner === studyScope()) this.syncState = 'error'
          throw new Error('同步暂未完成，本机记录会在恢复连接后补传')
        } finally {
          synchronizing.delete(owner)
          if (
            owner === studyScope() &&
            this.syncState !== 'error' &&
            revision !== this.syncVersion
          )
            this.scheduleSync()
        }
      })()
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
      const items = await getUserProgress()
      if (owner !== studyScope()) return false
      if (!items.some((item) => item.pid === pid))
        await setUserProgress(
          [...items, { pid, course, subject, type, time: String(Date.now()) }],
          owner,
        )
      queue('progress', pid, false, owner)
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
      const items = await getUserProgress()
      await setUserProgress(
        items.filter((item) => item.pid !== pid),
        owner,
      )
      queue('progress', pid, true, owner)
      await this.updateProgressCount()
      this.scheduleSync()
      return true
    },
    async updateProgressCount() {
      const question = useQuestionStore()
      this.profile.user_progress = {
        current: (await getUserProgress()).length,
        total: question.getCulturalCount() + question.getProfessionCount(),
      }
    },
    async isStar(pid: string) {
      return (await getFolderContent()).some((item) => item.pid === pid)
    },
    async addStar(pid: string, course: number, subject: number, type: number) {
      const owner = studyScope()
      const items = await getFolderContent()
      if (owner !== studyScope()) return false
      if (!items.some((item) => item.pid === pid))
        await setStarProgress(
          {
            folderName: 'wrong',
            items: [
              ...items,
              { pid, course, subject, type, time: String(Date.now()) },
            ],
          },
          owner,
        )
      queue('star', pid, false, owner)
      this.scheduleSync()
      return true
    },
    async deleteStar(pid: string) {
      const owner = studyScope()
      const items = await getFolderContent()
      await setStarProgress(
        {
          folderName: 'wrong',
          items: items.filter((item) => item.pid !== pid),
        },
        owner,
      )
      queue('star', pid, true, owner)
      this.scheduleSync()
      return true
    },
    getFolderContent(folderName = 'wrong') {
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
