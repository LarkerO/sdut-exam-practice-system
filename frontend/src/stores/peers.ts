import { defineStore } from 'pinia'
import {
  createStudyRoom,
  createStudyRoomStream,
  DEFAULT_ROOM_ID,
  deleteStudyRoom,
  fetchMyStudyRoomState,
  fetchPeersSummary,
  fetchRoomState,
  fetchStudyRooms,
  getTabClientId,
  joinStudyRoom,
  optOutStudyRoom,
  renameStudyRoom,
  sendPresenceHeartbeat,
  sendPresenceLeaveKeepalive,
  sendRoomCheer,
  updatePeerProfile,
  type MyStudyRoomState,
  type StudyRoomCheer,
  type StudyRoomMember,
  type StudyRoomSummary,
  type StudyRoomSyncPayload,
} from '@/services/peers'
import type {
  PeerActivityKey,
  PeerAvatarId,
  PeerMoodId,
  PeerStickerId,
} from '@/services/peer-assets'
import { useAuthStore } from '@/stores/auth'
import { useNotifyStore } from '@/stores/notify'
import { useUserStore } from '@/stores/user'

const HEARTBEAT_INTERVAL_MS = 25_000
const FALLBACK_POLL_INTERVAL_MS = 18_000
const SUMMARY_POLL_INTERVAL_MS = 60_000

let heartbeatTimer: number | undefined
let fallbackTimer: number | undefined
let summaryTimer: number | undefined
let stopStream: (() => void) | null = null
let activeRouteActivity: PeerActivityKey = 'home'
let activeRouteSubject = ''
let isPeersPageOpen = false
let lifecycleBound = false
let realtimeRunning = false
let sessionVersion = 0
let loginVersion = 0

export const usePeersStore = defineStore('peers', {
  state: () => ({
    onlineCount: 0,
    roomCount: 1,
    self: null as MyStudyRoomState | null,
    rooms: [] as StudyRoomSummary[],
    activeRoomId: DEFAULT_ROOM_ID,
    members: [] as StudyRoomMember[],
    cheers: [] as StudyRoomCheer[],
    lastSeq: 0,
    epoch: '',
    leaving: false,
    visibilityUnknown: false,
    loading: false,
    joining: false,
    savingProfile: false,
    savingRoom: false,
    sendingCheer: false,
    streamConnected: false,
    error: '',
  }),
  getters: {
    isOptedIn(state): boolean {
      return Boolean(state.self?.visible)
    },
    activeRoom(state): StudyRoomSummary | null {
      return (
        state.rooms.find((room) => room.id === state.activeRoomId) ||
        state.rooms[0] ||
        null
      )
    },
    previewMembers(state): StudyRoomMember[] {
      return state.members.slice(0, 3)
    },
  },
  actions: {
    resetLoginState() {
      loginVersion++
      this.stopRealtime(false)
      this.$reset()
      this.startSummaryPolling()
    },

    acceptEpoch(epoch: string) {
      if (epoch === this.epoch) return
      this.epoch = epoch
      this.lastSeq = 0
      this.cheers = []
    },

    clearPresence() {
      this.stopRealtime(false)
      if (this.self) this.self.visible = false
      this.members = []
      this.cheers = []
      this.lastSeq = 0
      this.epoch = ''
      this.visibilityUnknown = false
      this.startSummaryPolling()
    },

    setPeersPageOpen(open: boolean) {
      isPeersPageOpen = open
      if (open && this.isOptedIn && document.visibilityState === 'visible') {
        void this.resyncActiveRoomState()
      }
    },

    async refreshSummary() {
      try {
        const data = await fetchPeersSummary()
        this.onlineCount = data.onlineCount
        this.roomCount = data.roomCount
      } catch {
        // Summary polling is best-effort.
      }
    },

    startSummaryPolling() {
      this.stopSummaryPolling()
      void this.refreshSummary()
      summaryTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible' && !realtimeRunning) {
          if (this.visibilityUnknown && useUserStore().readLogin()) {
            void this.syncLoginState(activeRouteActivity, activeRouteSubject)
          } else {
            void this.refreshSummary()
          }
        }
      }, SUMMARY_POLL_INTERVAL_MS)
    },

    stopSummaryPolling() {
      window.clearInterval(summaryTimer)
      summaryTimer = undefined
    },

    // Issue 0 fix: on login, check persisted opt-in preference WITHOUT exposing user or opening SSE.
    async syncLoginState(activity: PeerActivityKey, subjectLabel = '') {
      activeRouteActivity = activity
      activeRouteSubject = subjectLabel
      if (!useUserStore().readLogin()) {
        this.resetLoginState()
        return
      }
      if (this.leaving) return
      const version = sessionVersion
      this.loading = true
      try {
        const data = await fetchMyStudyRoomState()
        if (version !== sessionVersion || this.leaving) return
        this.self = data.self
        this.onlineCount = data.onlineCount
        this.rooms = data.rooms
        this.roomCount = Math.max(1, data.rooms.length)
        this.activeRoomId = data.self.roomId || DEFAULT_ROOM_ID
        this.visibilityUnknown = false
        this.error = ''
        if (data.self.visible) {
          await this.activateRealtimeSession()
        } else {
          this.clearPresence()
        }
      } catch {
        if (version !== sessionVersion) return
        this.stopRealtime(false)
        this.startSummaryPolling()
      } finally {
        this.loading = false
      }
    },

    async refreshLobby() {
      if (!useUserStore().readLogin()) {
        await this.refreshSummary()
        return
      }
      if (this.leaving) return
      const version = sessionVersion
      this.loading = true
      try {
        const data = await fetchMyStudyRoomState()
        if (version !== sessionVersion || this.leaving) return
        this.self = data.self
        this.onlineCount = data.onlineCount
        this.rooms = data.rooms
        this.roomCount = Math.max(1, data.rooms.length)
        this.error = ''
      } catch {
        this.error = '暂时无法获取自习室列表，请稍后重试'
      } finally {
        this.loading = false
      }
    },

    async refreshRooms() {
      if (!useUserStore().readLogin()) return
      try {
        const login = loginVersion
        const data = await fetchStudyRooms()
        if (login !== loginVersion) return
        this.onlineCount = data.onlineCount
        this.rooms = data.rooms
        this.roomCount = Math.max(1, data.rooms.length)
      } catch {
        // Keep existing cached room list.
      }
    },

    // Explicit opt-in / switch room action
    async joinRoom(roomId = DEFAULT_ROOM_ID): Promise<boolean> {
      if (!useUserStore().readLogin() || this.joining || this.leaving)
        return false
      const login = loginVersion
      this.joining = true
      try {
        const data = await joinStudyRoom({
          roomId,
          clientId: getTabClientId(),
          activity: activeRouteActivity,
          subjectLabel: activeRouteSubject,
        })
        if (login !== loginVersion || !useUserStore().readLogin()) return false
        if (!data.self.visible) {
          this.clearPresence()
          return false
        }
        this.self = data.self
        this.visibilityUnknown = false
        sessionVersion++
        this.acceptEpoch(data.epoch)
        this.activeRoomId = data.room.id
        this.onlineCount = data.onlineCount
        this.rooms = data.rooms
        this.roomCount = Math.max(1, data.rooms.length)
        this.members = data.members
        this.cheers = [...data.cheers].sort((a, b) => a.seq - b.seq)
        this.lastSeq = data.seq
        this.error = ''
        this.ensureRealtimeTransport()
        return true
      } catch {
        if (login !== loginVersion) return false
        useNotifyStore().addMessage('failed', '加入自习室失败，请稍后重试')
        return false
      } finally {
        if (login === loginVersion) this.joining = false
      }
    },

    async optOut(): Promise<boolean> {
      if (!useUserStore().readLogin() || this.leaving || this.joining)
        return false
      this.leaving = true
      this.stopRealtime(false)
      const version = sessionVersion
      try {
        let data: Awaited<ReturnType<typeof optOutStudyRoom>>
        try {
          data = await optOutStudyRoom()
        } catch {
          // The request may have committed even if its response was lost.
          data = await fetchMyStudyRoomState()
        }
        if (version !== sessionVersion || !useUserStore().readLogin())
          return false
        this.self = data.self
        this.onlineCount = data.onlineCount
        if (data.self.visible) {
          this.visibilityUnknown = false
          await this.activateRealtimeSession()
          useNotifyStore().addMessage(
            'failed',
            '退出失败，当前仍为公开状态，请重试',
          )
          return false
        }
        this.clearPresence()
        useNotifyStore().addMessage('success', '已退出公共自习室并回到隐身模式')
        return true
      } catch {
        if (version !== sessionVersion) return false
        this.members = []
        this.cheers = []
        this.visibilityUnknown = true
        this.startSummaryPolling()
        useNotifyStore().addMessage(
          'failed',
          '暂时无法确认是否已隐身，请联网后重试退出',
        )
        return false
      } finally {
        this.leaving = false
      }
    },

    async createAndJoinRoom(name: string, subjectLabel = ''): Promise<boolean> {
      if (!useUserStore().readLogin() || this.savingRoom) return false
      this.savingRoom = true
      try {
        const { room } = await createStudyRoom({ name, subjectLabel })
        const ok = await this.joinRoom(room.id)
        if (ok) {
          useNotifyStore().addMessage('success', `已创建并进入「${room.name}」`)
        }
        return ok
      } catch {
        useNotifyStore().addMessage(
          'failed',
          '创建自习室失败，请检查名称（2–20 字）或稍后重试',
        )
        return false
      } finally {
        this.savingRoom = false
      }
    },

    async renameRoom(
      roomId: string,
      name: string,
      subjectLabel?: string,
    ): Promise<boolean> {
      if (!useUserStore().readLogin() || this.savingRoom) return false
      this.savingRoom = true
      try {
        const { room } = await renameStudyRoom(roomId, { name, subjectLabel })
        this.rooms = this.rooms.map((item) =>
          item.id === room.id
            ? { ...item, name: room.name, subjectLabel: room.subjectLabel }
            : item,
        )
        useNotifyStore().addMessage('success', `已更名为「${room.name}」`)
        return true
      } catch {
        useNotifyStore().addMessage('failed', '修改自习室名称失败，请稍后重试')
        return false
      } finally {
        this.savingRoom = false
      }
    },

    async dissolveRoom(roomId: string): Promise<boolean> {
      if (!useUserStore().readLogin() || this.savingRoom) return false
      this.savingRoom = true
      try {
        await deleteStudyRoom(roomId)
        useNotifyStore().addMessage('success', '已解散该自习室，返回综合大厅')
        if (this.activeRoomId === roomId && this.isOptedIn) {
          await this.joinRoom(DEFAULT_ROOM_ID)
        } else {
          await this.refreshRooms()
        }
        return true
      } catch {
        useNotifyStore().addMessage('failed', '解散自习室失败，请稍后重试')
        return false
      } finally {
        this.savingRoom = false
      }
    },

    async saveProfile(patch: {
      avatar?: PeerAvatarId | ''
      mood?: PeerMoodId
    }): Promise<boolean> {
      if (this.savingProfile) return false
      this.savingProfile = true
      try {
        const login = loginVersion
        const data = await updatePeerProfile(patch)
        if (login !== loginVersion) return false
        if (this.self) {
          this.self.avatar = data.self.avatar
          this.self.mood = data.self.mood
        }
        useNotifyStore().addMessage('success', '自习室头像与状态已更新')
        return true
      } catch {
        useNotifyStore().addMessage('failed', '更新状态失败，请稍后重试')
        return false
      } finally {
        this.savingProfile = false
      }
    },

    async sendCheer(sticker: PeerStickerId): Promise<boolean> {
      if (!this.isOptedIn || this.sendingCheer) return false
      this.sendingCheer = true
      try {
        await sendRoomCheer(this.activeRoomId, sticker)
        return true
      } catch {
        useNotifyStore().addMessage(
          'failed',
          '发送过于频繁或暂不可用，请稍后重试',
        )
        return false
      } finally {
        this.sendingCheer = false
      }
    },

    // Issue 4 fix: full room snapshot resync on initial connect & every SSE reconnect, sorted strictly by seq
    async resyncActiveRoomState() {
      if (!this.isOptedIn || !useUserStore().readLogin()) return
      try {
        const version = sessionVersion
        const roomId = this.activeRoomId
        const data = await fetchRoomState(roomId)
        if (
          version !== sessionVersion ||
          roomId !== this.activeRoomId ||
          !this.isOptedIn
        )
          return
        this.acceptEpoch(data.epoch)
        if (data.seq < this.lastSeq) return
        this.activeRoomId = data.room.id
        this.onlineCount = data.onlineCount
        this.rooms = data.rooms
        this.roomCount = Math.max(1, data.rooms.length)
        this.members = data.members
        this.mergeCheers(data.cheers)
        this.lastSeq = Math.max(this.lastSeq, data.seq)
        this.error = ''
      } catch {
        // Ignore transient sync error.
      }
    },

    mergeCheers(incoming: StudyRoomCheer[]) {
      const byId = new Map<string, StudyRoomCheer>()
      for (const item of this.cheers) {
        if (item.roomId === this.activeRoomId) byId.set(item.id, item)
      }
      for (const item of incoming) {
        if (item.roomId === this.activeRoomId) byId.set(item.id, item)
      }
      this.cheers = [...byId.values()]
        .sort((a, b) => a.seq - b.seq || a.createdAt - b.createdAt)
        .slice(-20)
    },

    applyCoalescedSync(payload: StudyRoomSyncPayload) {
      this.acceptEpoch(payload.epoch)
      if (payload.seq < this.lastSeq) return
      this.lastSeq = payload.seq
      this.onlineCount = payload.onlineCount
      this.rooms = payload.rooms
      this.roomCount = Math.max(1, payload.rooms.length)
      if (payload.roomId === this.activeRoomId) {
        this.members = payload.members
      } else if (!payload.rooms.some((r) => r.id === this.activeRoomId)) {
        this.activeRoomId = DEFAULT_ROOM_ID
        this.members = payload.members
        this.cheers = []
      }
    },

    async heartbeatNow() {
      if (!this.isOptedIn || !useUserStore().readLogin()) return
      try {
        const version = sessionVersion
        const roomId = this.activeRoomId
        const data = await sendPresenceHeartbeat({
          clientId: getTabClientId(),
          activity: activeRouteActivity,
          subjectLabel: activeRouteSubject,
        })
        if (version !== sessionVersion || roomId !== this.activeRoomId) return
        this.self = data.self
        this.onlineCount = data.onlineCount
        if (!data.self.visible) {
          this.clearPresence()
        } else if (data.self.roomId !== roomId) {
          this.activeRoomId = data.self.roomId
          this.members = []
          this.cheers = []
          await this.resyncActiveRoomState()
        }
      } catch {
        // Presence heartbeat is best-effort.
      }
    },

    updateRouteContext(activity: PeerActivityKey, subjectLabel = '') {
      const changed =
        activeRouteActivity !== activity || activeRouteSubject !== subjectLabel
      activeRouteActivity = activity
      activeRouteSubject = subjectLabel
      // Issue 0 fix: never send heartbeat if user has not opted in.
      if (changed && realtimeRunning && this.isOptedIn) {
        void this.heartbeatNow()
      }
    },

    async activateRealtimeSession() {
      this.ensureRealtimeTransport()
      await this.heartbeatNow()
      await this.resyncActiveRoomState()
    },

    ensureRealtimeTransport() {
      if (realtimeRunning) return
      realtimeRunning = true
      this.stopSummaryPolling()
      this.bindLifecycleListeners()

      window.clearInterval(heartbeatTimer)
      heartbeatTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible' && this.isOptedIn) {
          void this.heartbeatNow()
        }
      }, HEARTBEAT_INTERVAL_MS)

      window.clearInterval(fallbackTimer)
      fallbackTimer = window.setInterval(() => {
        if (document.visibilityState !== 'visible' || !this.isOptedIn) return
        if (!this.streamConnected && isPeersPageOpen) {
          void this.resyncActiveRoomState()
        }
      }, FALLBACK_POLL_INTERVAL_MS)

      const authStore = useAuthStore()
      stopStream?.()
      stopStream = createStudyRoomStream({
        getRoomId: () => this.activeRoomId,
        getClientId: () => getTabClientId(),
        getToken: () => authStore.readToken(),
        refreshToken: (failedToken) =>
          authStore.refreshTokenAndRetry(failedToken),
        onConnectionChange: (connected) => {
          this.streamConnected = connected
        },
        onReady: (payload) => {
          sessionVersion++
          this.acceptEpoch(payload.epoch)
          void this.resyncActiveRoomState()
        },
        onRoomSync: (payload) => {
          // Issue 1 fix: consume coalesced snapshot directly without refetch storm
          this.applyCoalescedSync(payload)
        },
        onCheer: (cheer) => {
          this.mergeCheers([cheer])
          this.lastSeq = Math.max(this.lastSeq, cheer.seq)
        },
        onOptOutDetected: () => this.clearPresence(),
      })
    },

    stopRealtime(notifyTabLeave = false) {
      if (notifyTabLeave) {
        const token = useAuthStore().readToken()
        if (token) sendPresenceLeaveKeepalive(token, getTabClientId())
      }
      sessionVersion++
      realtimeRunning = false
      stopStream?.()
      stopStream = null
      window.clearInterval(heartbeatTimer)
      window.clearInterval(fallbackTimer)
      heartbeatTimer = undefined
      fallbackTimer = undefined
      this.streamConnected = false
    },

    bindLifecycleListeners() {
      if (lifecycleBound) return
      lifecycleBound = true
      document.addEventListener('visibilitychange', () => {
        if (
          document.visibilityState === 'visible' &&
          realtimeRunning &&
          this.isOptedIn
        ) {
          void this.heartbeatNow()
          if (isPeersPageOpen) void this.resyncActiveRoomState()
        }
      })
      window.addEventListener('pagehide', () => {
        if (!realtimeRunning || !this.isOptedIn) return
        const token = useAuthStore().readToken()
        // Issue 2 fix: only remove THIS tab's clientId, keeping other tabs/devices online.
        if (token) sendPresenceLeaveKeepalive(token, getTabClientId())
      })
    },
  },
})
