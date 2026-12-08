import { defineStore } from 'pinia'
import { get, post, type ApiEnvelope } from '@/api/api'
import { useUserStore, type UserSettings, type UserProfile } from './user'
import { studyScope } from '@/idb/idb'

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
      localStorage.setItem(
        'setting:' + studyScope(),
        JSON.stringify(useUserStore().setting),
      )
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
      const response = await get<ApiEnvelope<UserSettings>>('/user/setting')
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
      const user = useUserStore()
      const profile = response.data.data
      user.profile = { ...user.emptyProfile(), ...profile }
      localStorage.setItem('study_user', profile.uuid)
      user.login.isLogged = true
    },
    async refreshTokenAndRetry() {
      if (refreshing) return refreshing
      this.isTokenRefreshing = true
      refreshing = (async () => {
        try {
          const response = await post<ApiEnvelope<SessionTokens>>(
            '/auth/refresh',
            { refresh_token: this.readRefreshToken() },
          )
          if (response.data.code !== 200) throw new Error('登录已失效')
          this.setToken(response.data.data.access_token)
          this.setRefreshToken(response.data.data.refresh_token)
        } catch {
          this.clearSession()
          throw new Error('登录已失效，请重新登录')
        } finally {
          this.isTokenRefreshing = false
          refreshing = null
        }
      })()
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
    },
    async initialize() {
      if (initializing) return initializing
      this.isLoading = true
      initializing = (async () => {
        try {
          if (this.readToken()) {
            await this.getUserProfile()
            try {
              await this.getUserSetting()
            } catch {
              useUserStore().setting =
                this.readUserSetting() || useUserStore().defaultSettings()
            }
            await useUserStore()
              .syncAll()
              .catch(() => {})
          } else {
            localStorage.removeItem('study_user')
            useUserStore().setting =
              this.readUserSetting() || useUserStore().defaultSettings()
          }
        } finally {
          await useUserStore().updateProgressCount()
          this.isLoading = false
          initializing = null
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
