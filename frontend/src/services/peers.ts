import { get, post, type ApiEnvelope } from '@/api/api'
import { clientProtocol } from '@/services/app-compatibility'
import type {
  PeerActivityKey,
  PeerAvatarId,
  PeerStickerId,
} from '@/services/peer-assets'

export interface PeerUserSummary {
  uuid: string
  nick: string
  avatar: PeerAvatarId
  statusText: string
  activity: PeerActivityKey
  subjectLabel: string
  online: boolean
  lastActiveAt: number
  isAdmin: boolean
}

export interface MyPeerProfile extends PeerUserSummary {
  visible: boolean
}

export interface PeerMessage {
  id: string
  senderUuid: string
  recipientUuid: string
  kind: 'text' | 'sticker'
  content: string
  sticker: PeerStickerId | null
  createdAt: number
  readAt: number | null
}

export interface PeerConversationSummary {
  peer: PeerUserSummary
  lastMessage: PeerMessage
  unreadCount: number
}

export interface OnlinePeersResponse {
  onlineCount: number
  self: MyPeerProfile
  peers: PeerUserSummary[]
  unreadTotal: number
}

export interface PresenceHeartbeatResponse {
  self: MyPeerProfile
  onlineCount: number
  unreadTotal: number
}

export interface ConversationsResponse {
  conversations: PeerConversationSummary[]
  unreadTotal: number
}

export interface MessagesResponse {
  peer: PeerUserSummary
  messages: PeerMessage[]
  hasMore: boolean
}

export interface PeerStreamReadyPayload {
  unreadTotal: number
  onlineCount: number
}

export interface PeerStreamMessagePayload {
  message: PeerMessage
  sender: {
    uuid: string
    nick: string
    avatar: PeerAvatarId
  }
}

export interface PeerStreamReadPayload {
  readerUuid: string
  peerUuid: string
  readAt: number
}

export interface PeerStreamPresencePayload {
  userUuid: string
  online: boolean
  visible: boolean
  activity: PeerActivityKey
  subjectLabel: string
  updatedAt: number
}

export async function fetchPeersSummary(): Promise<{ onlineCount: number }> {
  const response =
    await get<ApiEnvelope<{ onlineCount: number }>>('/peers/summary')
  return response.data.data
}

export async function fetchOnlinePeers(): Promise<OnlinePeersResponse> {
  const response = await get<ApiEnvelope<OnlinePeersResponse>>('/peers/online')
  return response.data.data
}

export async function sendPresenceHeartbeat(
  activity: PeerActivityKey,
  subjectLabel = '',
): Promise<PresenceHeartbeatResponse> {
  const response = await post<ApiEnvelope<PresenceHeartbeatResponse>>(
    '/peers/presence',
    { activity, subjectLabel },
  )
  return response.data.data
}

export function sendPresenceLeaveKeepalive(token: string) {
  if (!token) return
  try {
    void fetch('/api/peers/presence/leave', {
      method: 'POST',
      keepalive: true,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-App-Protocol': String(clientProtocol),
      },
      body: '{}',
    })
  } catch {
    // Ignore unload transport failures.
  }
}

export async function updatePeerProfile(patch: {
  avatar?: PeerAvatarId | ''
  statusText?: string
  visible?: boolean
}): Promise<{ self: MyPeerProfile; onlineCount: number }> {
  const response = await post<
    ApiEnvelope<{ self: MyPeerProfile; onlineCount: number }>
  >('/peers/profile', patch)
  return response.data.data
}

export async function fetchConversations(): Promise<ConversationsResponse> {
  const response = await get<ApiEnvelope<ConversationsResponse>>(
    '/peers/conversations',
  )
  return response.data.data
}

export async function fetchPeerMessages(
  peerUuid: string,
  options?: { before?: number; limit?: number },
): Promise<MessagesResponse> {
  const response = await get<ApiEnvelope<MessagesResponse>>(
    `/peers/messages/${encodeURIComponent(peerUuid)}`,
    options,
  )
  return response.data.data
}

export async function sendPeerMessage(payload: {
  recipientUuid: string
  kind?: 'text' | 'sticker'
  content?: string
  sticker?: PeerStickerId
}): Promise<{ message: PeerMessage }> {
  const response = await post<ApiEnvelope<{ message: PeerMessage }>>(
    '/peers/messages',
    payload,
  )
  return response.data.data
}

export async function markPeerConversationRead(
  peerUuid: string,
): Promise<{ marked: number; readAt: number; unreadTotal: number }> {
  const response = await post<
    ApiEnvelope<{ marked: number; readAt: number; unreadTotal: number }>
  >(`/peers/messages/${encodeURIComponent(peerUuid)}/read`, {})
  return response.data.data
}

export interface PeerStreamHandlers {
  getToken: () => string | null
  refreshToken: (failedToken?: string) => Promise<void>
  onConnectionChange: (connected: boolean) => void
  onReady: (payload: PeerStreamReadyPayload) => void
  onMessage: (payload: PeerStreamMessagePayload) => void
  onRead: (payload: PeerStreamReadPayload) => void
  onPresence: (payload: PeerStreamPresencePayload) => void
}

export function createPeerStream(handlers: PeerStreamHandlers): () => void {
  let closed = false
  let controller: AbortController | null = null
  let reconnectTimer: number | undefined
  let attempt = 0

  const scheduleReconnect = () => {
    if (closed) return
    const delay = Math.min(2000 * Math.pow(2, attempt), 20000)
    attempt = Math.min(attempt + 1, 5)
    window.clearTimeout(reconnectTimer)
    reconnectTimer = window.setTimeout(() => {
      void connect()
    }, delay)
  }

  const dispatchBlock = (rawBlock: string) => {
    let eventName = 'message'
    const dataLines: string[] = []
    for (const line of rawBlock.split(/\r?\n/)) {
      if (!line || line.startsWith(':')) continue
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim())
      }
    }
    if (!dataLines.length) return
    try {
      const parsed = JSON.parse(dataLines.join('\n'))
      if (eventName === 'ready') handlers.onReady(parsed)
      else if (eventName === 'message') handlers.onMessage(parsed)
      else if (eventName === 'read') handlers.onRead(parsed)
      else if (eventName === 'presence') handlers.onPresence(parsed)
    } catch {
      // Ignore malformed SSE payload.
    }
  }

  const connect = async () => {
    if (closed) return
    const token = handlers.getToken()
    if (!token) {
      handlers.onConnectionChange(false)
      return
    }

    controller?.abort()
    controller = new AbortController()

    try {
      const response = await fetch('/api/peers/stream', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
          'X-App-Protocol': String(clientProtocol),
        },
        signal: controller.signal,
      })

      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || !contentType.includes('text/event-stream')) {
        if (contentType.includes('application/json')) {
          const body = (await response.json().catch(() => null)) as {
            code?: number
            data?: { type?: string }
          } | null
          const errType = body?.data?.type
          if (
            errType &&
            ['expiry_token', 'token_not_exist', 'lack_token'].includes(errType)
          ) {
            await handlers.refreshToken(token).catch(() => {})
          }
        }
        handlers.onConnectionChange(false)
        scheduleReconnect()
        return
      }

      if (!response.body) {
        handlers.onConnectionChange(false)
        scheduleReconnect()
        return
      }

      attempt = 0
      handlers.onConnectionChange(true)

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (!closed) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split(/\r?\n\r?\n/)
        buffer = parts.pop() || ''
        for (const block of parts) {
          if (block.trim()) dispatchBlock(block)
        }
      }
    } catch {
      // Connection aborted or network interrupted.
    } finally {
      handlers.onConnectionChange(false)
      if (!closed) scheduleReconnect()
    }
  }

  void connect()

  return () => {
    closed = true
    window.clearTimeout(reconnectTimer)
    controller?.abort()
    controller = null
    handlers.onConnectionChange(false)
  }
}
