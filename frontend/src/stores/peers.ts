import { defineStore } from 'pinia'
import {
  createPeerStream,
  fetchConversations,
  fetchOnlinePeers,
  fetchPeerMessages,
  fetchPeersSummary,
  markPeerConversationRead,
  sendPeerMessage,
  sendPresenceHeartbeat,
  sendPresenceLeaveKeepalive,
  updatePeerProfile,
  type MyPeerProfile,
  type PeerConversationSummary,
  type PeerMessage,
  type PeerStreamMessagePayload,
  type PeerStreamPresencePayload,
  type PeerStreamReadPayload,
  type PeerUserSummary,
} from '@/services/peers'
import {
  getPeerSticker,
  type PeerActivityKey,
  type PeerAvatarId,
  type PeerStickerId,
} from '@/services/peer-assets'
import { useAuthStore } from '@/stores/auth'
import { useCardStore } from '@/stores/card'
import { useNotifyStore } from '@/stores/notify'
import { useUserStore } from '@/stores/user'

const HEARTBEAT_INTERVAL_MS = 25_000
const FALLBACK_POLL_INTERVAL_MS = 12_000
const GUEST_SUMMARY_INTERVAL_MS = 60_000

let heartbeatTimer: number | undefined
let fallbackTimer: number | undefined
let guestTimer: number | undefined
let presenceRefreshTimer: number | undefined
let stopStream: (() => void) | null = null
let activeRouteActivity: PeerActivityKey = 'home'
let activeRouteSubject = ''
let isPeersPageOpen = false
let lifecycleBound = false
let sessionActive = false

export const usePeersStore = defineStore('peers', {
  state: () => ({
    onlineCount: 0,
    self: null as MyPeerProfile | null,
    onlinePeers: [] as PeerUserSummary[],
    conversations: [] as PeerConversationSummary[],
    unreadTotal: 0,
    selectedPeerUuid: null as string | null,
    activePeer: null as PeerUserSummary | null,
    messagesByPeer: {} as Record<string, PeerMessage[]>,
    hasMoreByPeer: {} as Record<string, boolean>,
    loadingOnline: false,
    loadingConversations: false,
    loadingMessages: false,
    loadingMore: false,
    sending: false,
    savingProfile: false,
    streamConnected: false,
    error: '',
  }),
  getters: {
    activeMessages(state): PeerMessage[] {
      if (!state.selectedPeerUuid) return []
      return state.messagesByPeer[state.selectedPeerUuid] || []
    },
    activeHasMore(state): boolean {
      if (!state.selectedPeerUuid) return false
      return Boolean(state.hasMoreByPeer[state.selectedPeerUuid])
    },
    previewOnlinePeers(state): PeerUserSummary[] {
      return state.onlinePeers.slice(0, 3)
    },
  },
  actions: {
    setPeersPageOpen(open: boolean) {
      isPeersPageOpen = open
      if (
        open &&
        this.selectedPeerUuid &&
        document.visibilityState === 'visible'
      ) {
        void this.markSelectedRead()
      }
    },

    async refreshGuestSummary() {
      try {
        const data = await fetchPeersSummary()
        this.onlineCount = data.onlineCount
      } catch {
        // Ignore transient summary fetch failures.
      }
    },

    startGuestSummary() {
      this.stopGuestSummary()
      void this.refreshGuestSummary()
      guestTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void this.refreshGuestSummary()
        }
      }, GUEST_SUMMARY_INTERVAL_MS)
    },

    stopGuestSummary() {
      window.clearInterval(guestTimer)
      guestTimer = undefined
    },

    async heartbeatNow() {
      const userStore = useUserStore()
      if (!userStore.readLogin()) return
      try {
        const data = await sendPresenceHeartbeat(
          activeRouteActivity,
          activeRouteSubject,
        )
        this.self = data.self
        this.onlineCount = data.onlineCount
        this.unreadTotal = data.unreadTotal
      } catch {
        // Presence heartbeat is best-effort.
      }
    },

    updateRouteContext(activity: PeerActivityKey, subjectLabel = '') {
      const changed =
        activeRouteActivity !== activity || activeRouteSubject !== subjectLabel
      activeRouteActivity = activity
      activeRouteSubject = subjectLabel
      if (changed && sessionActive && useUserStore().readLogin()) {
        void this.heartbeatNow()
      }
    },

    async refreshOnline() {
      if (!useUserStore().readLogin()) return
      this.loadingOnline = true
      try {
        const data = await fetchOnlinePeers()
        this.onlineCount = data.onlineCount
        this.self = data.self
        this.onlinePeers = data.peers
        this.unreadTotal = data.unreadTotal
        this.syncActivePeerMeta()
        this.error = ''
      } catch {
        this.error = '暂时无法获取在线同学列表，请稍后重试'
      } finally {
        this.loadingOnline = false
      }
    },

    async refreshConversations() {
      if (!useUserStore().readLogin()) return
      this.loadingConversations = true
      try {
        const data = await fetchConversations()
        this.conversations = data.conversations
        this.unreadTotal = data.unreadTotal
        this.syncActivePeerMeta()
      } catch {
        // Keep existing cached conversation list.
      } finally {
        this.loadingConversations = false
      }
    },

    async refreshAll() {
      await Promise.all([this.refreshOnline(), this.refreshConversations()])
    },

    syncActivePeerMeta() {
      if (!this.selectedPeerUuid) return
      const fromOnline = this.onlinePeers.find(
        (peer) => peer.uuid === this.selectedPeerUuid,
      )
      if (fromOnline) {
        this.activePeer = { ...fromOnline }
        return
      }
      const fromConv = this.conversations.find(
        (item) => item.peer.uuid === this.selectedPeerUuid,
      )
      if (fromConv) {
        this.activePeer = { ...fromConv.peer }
      }
    },

    async selectPeer(peerUuid: string, peerSnapshot?: PeerUserSummary) {
      if (!peerUuid) return
      this.selectedPeerUuid = peerUuid
      if (peerSnapshot) {
        this.activePeer = { ...peerSnapshot }
      } else {
        this.syncActivePeerMeta()
      }
      await this.loadMessages(peerUuid)
      await this.markSelectedRead()
    },

    clearSelectedPeer() {
      this.selectedPeerUuid = null
      this.activePeer = null
    },

    async loadMessages(peerUuid: string) {
      if (!useUserStore().readLogin()) return
      this.loadingMessages = true
      try {
        const data = await fetchPeerMessages(peerUuid, { limit: 40 })
        this.messagesByPeer[peerUuid] = data.messages
        this.hasMoreByPeer[peerUuid] = data.hasMore
        if (this.selectedPeerUuid === peerUuid) {
          this.activePeer = data.peer
        }
        this.error = ''
      } catch {
        this.error = '聊天记录加载失败，请稍后重试'
      } finally {
        this.loadingMessages = false
      }
    },

    async loadEarlierMessages() {
      const peerUuid = this.selectedPeerUuid
      if (!peerUuid || this.loadingMore || !this.hasMoreByPeer[peerUuid]) return
      const existing = this.messagesByPeer[peerUuid] || []
      const oldest = existing[0]
      if (!oldest) return
      this.loadingMore = true
      try {
        const data = await fetchPeerMessages(peerUuid, {
          before: oldest.createdAt,
          limit: 40,
        })
        const knownIds = new Set(existing.map((m) => m.id))
        const older = data.messages.filter((m) => !knownIds.has(m.id))
        this.messagesByPeer[peerUuid] = [...older, ...existing]
        this.hasMoreByPeer[peerUuid] = data.hasMore
      } catch {
        useNotifyStore().addMessage('failed', '加载更早消息失败，请稍后重试')
      } finally {
        this.loadingMore = false
      }
    },

    async markSelectedRead() {
      const peerUuid = this.selectedPeerUuid
      if (!peerUuid || !useUserStore().readLogin()) return
      const myUuid = useUserStore().profile.uuid
      const existing = this.messagesByPeer[peerUuid] || []
      const conv = this.conversations.find((c) => c.peer.uuid === peerUuid)
      const hasUnread =
        (conv?.unreadCount || 0) > 0 ||
        existing.some(
          (m) =>
            m.senderUuid === peerUuid &&
            m.recipientUuid === myUuid &&
            !m.readAt,
        )
      if (!hasUnread) return
      try {
        const result = await markPeerConversationRead(peerUuid)
        this.unreadTotal = result.unreadTotal
        if (conv) conv.unreadCount = 0
        this.messagesByPeer[peerUuid] = existing.map((m) =>
          m.senderUuid === peerUuid && !m.readAt
            ? { ...m, readAt: result.readAt }
            : m,
        )
      } catch {
        // Ignore transient read receipt failures.
      }
    },

    async sendText(content: string): Promise<boolean> {
      const peerUuid = this.selectedPeerUuid
      const trimmed = content.trim()
      if (!peerUuid || !trimmed || this.sending) return false
      this.sending = true
      try {
        const { message } = await sendPeerMessage({
          recipientUuid: peerUuid,
          kind: 'text',
          content: trimmed,
        })
        this.appendMessage(peerUuid, message)
        this.upsertConversationPreview(peerUuid, message, false)
        return true
      } catch {
        useNotifyStore().addMessage('failed', '消息发送失败，请稍后重试')
        return false
      } finally {
        this.sending = false
      }
    },

    async sendSticker(sticker: PeerStickerId): Promise<boolean> {
      const peerUuid = this.selectedPeerUuid
      if (!peerUuid || this.sending) return false
      const meta = getPeerSticker(sticker)
      this.sending = true
      try {
        const { message } = await sendPeerMessage({
          recipientUuid: peerUuid,
          kind: 'sticker',
          sticker,
          content: meta?.caption,
        })
        this.appendMessage(peerUuid, message)
        this.upsertConversationPreview(peerUuid, message, false)
        return true
      } catch {
        useNotifyStore().addMessage('failed', '贴纸发送失败，请稍后重试')
        return false
      } finally {
        this.sending = false
      }
    },

    async saveProfile(patch: {
      avatar?: PeerAvatarId | ''
      statusText?: string
      visible?: boolean
    }): Promise<boolean> {
      if (this.savingProfile) return false
      this.savingProfile = true
      try {
        const data = await updatePeerProfile(patch)
        this.self = data.self
        this.onlineCount = data.onlineCount
        await this.refreshOnline()
        useNotifyStore().addMessage('success', '自习室状态已更新')
        return true
      } catch {
        useNotifyStore().addMessage('failed', '状态更新失败，请稍后重试')
        return false
      } finally {
        this.savingProfile = false
      }
    },

    appendMessage(peerUuid: string, message: PeerMessage) {
      const list = this.messagesByPeer[peerUuid] || []
      if (list.some((item) => item.id === message.id)) return
      this.messagesByPeer[peerUuid] = [...list, message]
    },

    upsertConversationPreview(
      peerUuid: string,
      message: PeerMessage,
      incrementUnread: boolean,
      senderMeta?: { nick: string; avatar: PeerAvatarId },
    ) {
      const index = this.conversations.findIndex(
        (item) => item.peer.uuid === peerUuid,
      )
      if (index >= 0) {
        const current = this.conversations[index]
        const updated: PeerConversationSummary = {
          ...current,
          lastMessage: message,
          unreadCount: incrementUnread
            ? current.unreadCount + 1
            : current.unreadCount,
        }
        this.conversations.splice(index, 1)
        this.conversations.unshift(updated)
        return
      }
      const fromOnline =
        this.onlinePeers.find((p) => p.uuid === peerUuid) ||
        (this.activePeer?.uuid === peerUuid ? this.activePeer : null)
      const peer: PeerUserSummary = fromOnline
        ? { ...fromOnline }
        : {
            uuid: peerUuid,
            nick: senderMeta?.nick || '同学',
            avatar: senderMeta?.avatar || 'avatar-01',
            statusText: '',
            activity: 'other',
            subjectLabel: '',
            online: false,
            lastActiveAt: message.createdAt,
            isAdmin: false,
          }
      this.conversations.unshift({
        peer,
        lastMessage: message,
        unreadCount: incrementUnread ? 1 : 0,
      })
    },

    handleStreamMessage(payload: PeerStreamMessagePayload) {
      const myUuid = useUserStore().profile.uuid
      const { message, sender } = payload
      const isIncoming = message.recipientUuid === myUuid
      const otherUuid = isIncoming ? message.senderUuid : message.recipientUuid
      const existing = this.messagesByPeer[otherUuid] || []
      const alreadyKnown = existing.some((item) => item.id === message.id)
      if (alreadyKnown) return

      this.appendMessage(otherUuid, message)

      const activelyReading =
        isPeersPageOpen &&
        this.selectedPeerUuid === otherUuid &&
        document.visibilityState === 'visible'

      if (isIncoming && activelyReading) {
        this.upsertConversationPreview(otherUuid, message, false, sender)
        void this.markSelectedRead()
        return
      }

      if (isIncoming) {
        this.unreadTotal += 1
        this.upsertConversationPreview(otherUuid, message, true, sender)
        if (!useCardStore().questionFocusMode) {
          const preview =
            message.kind === 'sticker'
              ? `[贴纸] ${message.content}`
              : message.content.length > 24
                ? `${message.content.slice(0, 24)}…`
                : message.content
          useNotifyStore().addMessage(
            'info',
            `${sender.nick} 发来消息：${preview}`,
            4000,
          )
        }
      } else {
        this.upsertConversationPreview(otherUuid, message, false)
      }
    },

    handleStreamRead(payload: PeerStreamReadPayload) {
      const myUuid = useUserStore().profile.uuid
      if (payload.peerUuid === myUuid) {
        const list = this.messagesByPeer[payload.readerUuid]
        if (list?.length) {
          this.messagesByPeer[payload.readerUuid] = list.map((m) =>
            m.senderUuid === myUuid && !m.readAt
              ? { ...m, readAt: payload.readAt }
              : m,
          )
        }
      } else if (payload.readerUuid === myUuid) {
        const conv = this.conversations.find(
          (item) => item.peer.uuid === payload.peerUuid,
        )
        if (conv && conv.unreadCount > 0) {
          this.unreadTotal = Math.max(0, this.unreadTotal - conv.unreadCount)
          conv.unreadCount = 0
        }
      }
    },

    handleStreamPresence(payload: PeerStreamPresencePayload) {
      const updatePeer = (peer: PeerUserSummary) => {
        if (peer.uuid !== payload.userUuid) return
        peer.online = payload.online && payload.visible
        peer.activity = payload.activity
        peer.subjectLabel = payload.subjectLabel
        peer.lastActiveAt = payload.updatedAt
      }
      this.onlinePeers.forEach(updatePeer)
      this.conversations.forEach((c) => updatePeer(c.peer))
      if (this.activePeer) updatePeer(this.activePeer)

      window.clearTimeout(presenceRefreshTimer)
      presenceRefreshTimer = window.setTimeout(() => {
        if (sessionActive && document.visibilityState === 'visible') {
          void this.refreshOnline()
        }
      }, 600)
    },

    startSession(activity: PeerActivityKey, subjectLabel = '') {
      activeRouteActivity = activity
      activeRouteSubject = subjectLabel
      if (sessionActive) {
        void this.heartbeatNow()
        return
      }
      sessionActive = true
      this.stopGuestSummary()
      this.bindLifecycleListeners()

      void this.heartbeatNow().then(() => this.refreshAll())

      window.clearInterval(heartbeatTimer)
      heartbeatTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void this.heartbeatNow()
        }
      }, HEARTBEAT_INTERVAL_MS)

      window.clearInterval(fallbackTimer)
      fallbackTimer = window.setInterval(() => {
        if (document.visibilityState !== 'visible') return
        if (!this.streamConnected) {
          void this.refreshAll()
          if (isPeersPageOpen && this.selectedPeerUuid) {
            void this.loadMessages(this.selectedPeerUuid)
          }
        } else if (isPeersPageOpen) {
          void this.refreshOnline()
        }
      }, FALLBACK_POLL_INTERVAL_MS)

      const authStore = useAuthStore()
      stopStream?.()
      stopStream = createPeerStream({
        getToken: () => authStore.readToken(),
        refreshToken: (failedToken) =>
          authStore.refreshTokenAndRetry(failedToken),
        onConnectionChange: (connected) => {
          this.streamConnected = connected
        },
        onReady: (payload) => {
          this.unreadTotal = payload.unreadTotal
          this.onlineCount = payload.onlineCount
        },
        onMessage: (payload) => this.handleStreamMessage(payload),
        onRead: (payload) => this.handleStreamRead(payload),
        onPresence: (payload) => this.handleStreamPresence(payload),
      })
    },

    stopSession(notifyServer = false) {
      if (notifyServer) {
        const token = useAuthStore().readToken()
        if (token) sendPresenceLeaveKeepalive(token)
      }
      sessionActive = false
      stopStream?.()
      stopStream = null
      window.clearInterval(heartbeatTimer)
      window.clearInterval(fallbackTimer)
      window.clearTimeout(presenceRefreshTimer)
      heartbeatTimer = undefined
      fallbackTimer = undefined
      presenceRefreshTimer = undefined
      this.streamConnected = false
      this.self = null
      this.onlinePeers = []
      this.conversations = []
      this.unreadTotal = 0
      this.selectedPeerUuid = null
      this.activePeer = null
      this.messagesByPeer = {}
      this.hasMoreByPeer = {}
      this.error = ''
    },

    bindLifecycleListeners() {
      if (lifecycleBound) return
      lifecycleBound = true
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && sessionActive) {
          void this.heartbeatNow()
          if (isPeersPageOpen) {
            void this.refreshAll()
            if (this.selectedPeerUuid) void this.markSelectedRead()
          }
        }
      })
      window.addEventListener('pagehide', () => {
        if (!sessionActive) return
        const token = useAuthStore().readToken()
        if (token) sendPresenceLeaveKeepalive(token)
      })
    },
  },
})
