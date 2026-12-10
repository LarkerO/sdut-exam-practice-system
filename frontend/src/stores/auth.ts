import { defineStore } from 'pinia'
import { get, post, type ApiEnvelope } from '@/api/api'
import { useUserStore, type UserSettings, type UserProfile } from './user'
import { studyScope } from '@/idb/idb'
import { useNotifyStore } from './notify'
import { withBrowserLock } from '@/utils/browser-lock'
import { recordsChanged } from '@/services/study-changes'
import { recordCollection } from '@/services/collection-ledger'

interface SessionTokens {
  access_token: string
  refresh_token: string
}
let refreshing: Promise<void> | null = null
let initializing: Promise<void> | null = null
export const useAuthStore = defineStore('auth', {
  state: () => ({
    isLoading: false,
    token: localStorage.getItem('token') || '',
    refreshToken: localStorage.getItem('refresh_token') || '',
    isTokenRefreshing: false,
  }),
  actions: {
    setToken(token: string) {
      this.token = token
      localStorage.setItem('token', token)
    },
    setRefreshToken(token: string) {
      this.refreshToken = token
      localStorage.setItem('refresh_token', token)
    },
    readToken() {
      return localStorage.getItem('token')
    },
    readRefreshToken() {
      return localStorage.getItem('refresh_token')
    },
    deleteToken() {
      this.token = ''
      localStorage.removeItem('token')
    },
    deleteRefreshToken() {
      this.refreshToken = ''
      localStorage.removeItem('refresh_token')
    },
    setUserSetting() {
      const key = 'setting:' + studyScope()
      const previous = localStorage.getItem(key)
      const next = JSON.stringify(useUserStore().setting)
      localStorage.setItem(key, next)
      if (previous !== next)
        recordCollection('settings', studyScope(), previous !== null)
    },
    readUserSetting() {
      try {
        return JSON.parse(
          localStorage.getItem('setting:' + studyScope()) || 'null',
        )
      } catch {
        return null
      }
    },
    deleteUserSetting() {
      localStorage.removeItem('setting:' + studyScope())
    },
    async getUserSetting() {
      const owner = studyScope()
      const response = await get<ApiEnvelope<UserSettings>>('/user/setting')
      if (owner !== studyScope()) return
      useUserStore().setting = {
        ...useUserStore().defaultSettings(),
        ...response.data.data,
      }
      if (localStorage.getItem('study_sync_paused:' + studyScope()))
        useUserStore().setting.auto_sync_data = false
      this.setUserSetting()
    },
    async saveUserSetting(setting: object) {
      await post('/user/setting', setting)
      await this.getUserSetting()
    },
    async getUserProfile() {
      const response = await get<ApiEnvelope<UserProfile>>('/user/profile')
      if (
        response.config.headers.Authorization !== `Bearer ${this.readToken()}`
      )
        throw new Error('登录状态已变化，请重试')
      const user = useUserStore()
      const profile = response.data.data
      user.profile = { ...user.emptyProfile(), ...profile }
      localStorage.setItem('study_user', profile.uuid)
      user.login.isLogged = true
      recordsChanged()
    },
    async refreshTokenAndRetry(failedAccessToken?: string) {
      if (refreshing) return refreshing
      const previousRefreshToken = this.readRefreshToken()
      this.isTokenRefreshing = true
      refreshing = withBrowserLock('study-auth-refresh', async () => {
        // Another tab, or an earlier response, may already have rotated it.
        if (
          this.readRefreshToken() !== previousRefreshToken ||
          (failedAccessToken && this.readToken() !== failedAccessToken)
        ) {
          if (!this.readToken()) throw new Error('登录已失效，请重新登录')
          this.token = this.readToken() || ''
          this.refreshToken = this.readRefreshToken() || ''
          return
        }
        if (!previousRefreshToken) throw new Error('登录已失效，请重新登录')
        const response = await post<ApiEnvelope<SessionTokens>>(
          '/auth/refresh',
          { refresh_token: previousRefreshToken },
        )
        // A logout or account switch while this request ran wins.
        if (this.readRefreshToken() !== previousRefreshToken)
          throw new Error('登录状态已变化，请重试')
        if (response.data.code !== 200) {
          if (response.data.code === 401) this.clearSession()
          throw new Error(
            response.data.code === 401
              ? '登录已失效，请重新登录'
              : '登录服务暂不可用，请稍后重试',
          )
        }
        this.setToken(response.data.data.access_token)
        this.setRefreshToken(response.data.data.refresh_token)
      }).finally(() => {
        this.isTokenRefreshing = false
        refreshing = null
      })
      return refreshing
    },
    clearSession() {
      this.deleteToken()
      this.deleteRefreshToken()
      localStorage.removeItem('study_user')
      const user = useUserStore()
      user.login.isLogged = false
      user.resetProfile()
      user.setting = this.readUserSetting() || user.defaultSettings()
      recordsChanged()
    },
    async initialize() {
      if (initializing) return initializing
      this.isLoading = true
      initializing = (async () => {
        try {
          // Restore the known local account before network validation. A network
          // failure must not move an offline learner into the guest partition.
          const owner = studyScope()
          if (
            owner !== 'guest' &&
            (this.readToken() || this.readRefreshToken())
          ) {
            const user = useUserStore()
            if (user.profile.uuid !== owner) user.resetProfile()
            user.profile.uuid = owner
            user.login.isLogged = true
            user.setting = this.readUserSetting() || user.defaultSettings()
          }
          if (!this.readToken() && this.readRefreshToken())
            await this.refreshTokenAndRetry()
          if (this.readToken()) {
            await this.getUserProfile()
            try {
              await this.getUserSetting()
            } catch {
              useUserStore().setting =
                this.readUserSetting() || useUserStore().defaultSettings()
            }
            void useUserStore()
              .syncAll()
              .catch(() => {
                useNotifyStore().addMessage(
                  'failed',
                  '部分学习记录尚未同步，本机记录已保留，将在恢复连接后重试。',
                )
              })
          } else {
            localStorage.removeItem('study_user')
            useUserStore().login.isLogged = false
            useUserStore().resetProfile()
            useUserStore().setting =
              this.readUserSetting() || useUserStore().defaultSettings()
            if (owner !== 'guest') recordsChanged()
          }
        } finally {
          try {
            await useUserStore().updateProgressCount()
          } finally {
            this.isLoading = false
            initializing = null
          }
        }
      })()
      return initializing
    },
    startLogin() {
      const returnTo = location.pathname.startsWith('/auth/')
        ? '/'
        : location.pathname + location.search
      location.assign(
        '/api/auth/login?return_to=' + encodeURIComponent(returnTo),
      )
    },
    async finishLogin() {
      const response = await post<ApiEnvelope<SessionTokens>>(
        '/auth/session',
        {},
      )
      if (response.data.code !== 200)
        throw new Error('登录未完成或已过期，请重新登录')
      this.setToken(response.data.data.access_token)
      this.setRefreshToken(response.data.data.refresh_token)
      await this.initialize()
    },
  },
})
