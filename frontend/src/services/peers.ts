import { get, post, type ApiEnvelope } from '@/api/api'
import { clientProtocol } from '@/services/app-compatibility'
import type {
  PeerActivityKey,
  PeerAvatarId,
  PeerMoodId,
  PeerStickerId,
} from '@/services/peer-assets'

export const DEFAULT_ROOM_ID = 'hall'

export interface StudyRoomMember {
  memberId: string
  nick: string
  avatar: PeerAvatarId
  mood: PeerMoodId
  activity: PeerActivityKey
  subjectLabel: string
  roomId: string
  joinedAt: number
  lastActiveAt: number
  isSelf: boolean
}

export interface MyStudyRoomState {
  memberId: string
  nick: string
  avatar: PeerAvatarId
  mood: PeerMoodId
  visible: boolean
  roomId: string
  activity: PeerActivityKey
  subjectLabel: string
  joinedAt: number
  activeSessionCount: number
}

export interface StudyRoomSummary {
  id: string
  name: string
  subjectLabel: string
  creatorName: string
  memberCount: number
  isDefault: boolean
  isOwner: boolean
  createdAt: number
}

export interface StudyRoomCheer {
  id: string
  seq: number
  roomId: string
  memberId: string
  senderNick: string
  senderAvatar: PeerAvatarId
  sticker: PeerStickerId
  caption: string
  createdAt: number
}

export interface PeersSummaryResponse {
  onlineCount: number
  roomCount: number
}

export interface MyStudyRoomResponse {
  self: MyStudyRoomState
  onlineCount: number
  rooms: StudyRoomSummary[]
}

export interface StudyRoomStateResponse {
  epoch: string
  seq: number
  onlineCount: number
  rooms: StudyRoomSummary[]
  room: StudyRoomSummary
  members: StudyRoomMember[]
  cheers: StudyRoomCheer[]
}

export interface JoinStudyRoomResponse extends StudyRoomStateResponse {
  self: MyStudyRoomState
}

export interface StudyRoomSyncPayload {
  epoch: string
  seq: number
  onlineCount: number
  roomId: string
  rooms: StudyRoomSummary[]
  members: StudyRoomMember[]
}

export interface StudyRoomReadyPayload {
  epoch: string
  seq: number
  roomId: string
  onlineCount: number
}

let cachedClientId = ''
export function getTabClientId(): string {
  if (cachedClientId) return cachedClientId
  try {
    const existing = sessionStorage.getItem('study_room_client_id')
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      cachedClientId = existing
      return cachedClientId
    }
  } catch {
    // Ignore storage restriction.
  }
  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  cachedClientId = generated
  try {
    sessionStorage.setItem('study_room_client_id', generated)
  } catch {
    // Ignore storage restriction.
  }
  return cachedClientId
}

export async function fetchPeersSummary(): Promise<PeersSummaryResponse> {
  const response =
    await get<ApiEnvelope<PeersSummaryResponse>>('/peers/summary')
  return response.data.data
}

export async function fetchMyStudyRoomState(): Promise<MyStudyRoomResponse> {
  const response = await get<ApiEnvelope<MyStudyRoomResponse>>('/peers/me')
  return response.data.data
}

export async function fetchStudyRooms(): Promise<{
  onlineCount: number
  rooms: StudyRoomSummary[]
}> {
  const response =
    await get<ApiEnvelope<{ onlineCount: number; rooms: StudyRoomSummary[] }>>(
      '/peers/rooms',
    )
  return response.data.data
}

export async function createStudyRoom(payload: {
  name: string
  subjectLabel?: string
}): Promise<{ room: StudyRoomSummary }> {
  const response = await post<ApiEnvelope<{ room: StudyRoomSummary }>>(
    '/peers/rooms',
    payload,
  )
  return response.data.data
}

export async function renameStudyRoom(
  roomId: string,
  payload: { name: string; subjectLabel?: string },
): Promise<{ room: StudyRoomSummary }> {
  const response = await post<ApiEnvelope<{ room: StudyRoomSummary }>>(
    `/peers/rooms/${encodeURIComponent(roomId)}/rename`,
    payload,
  )
  return response.data.data
}

export async function deleteStudyRoom(
  roomId: string,
): Promise<{ deleted: boolean }> {
  const response = await post<ApiEnvelope<{ deleted: boolean }>>(
    `/peers/rooms/${encodeURIComponent(roomId)}/delete`,
    {},
  )
  return response.data.data
}

export async function fetchRoomState(
  roomId: string,
  sinceSeq?: number,
): Promise<StudyRoomStateResponse> {
  const response = await get<ApiEnvelope<StudyRoomStateResponse>>(
    `/peers/rooms/${encodeURIComponent(roomId)}/state`,
    sinceSeq ? { sinceSeq } : undefined,
  )
  return response.data.data
}

export async function joinStudyRoom(payload: {
  roomId: string
  clientId: string
  activity: PeerActivityKey
  subjectLabel?: string
}): Promise<JoinStudyRoomResponse> {
  const response = await post<ApiEnvelope<JoinStudyRoomResponse>>(
    '/peers/join',
    payload,
  )
  return response.data.data
}

export async function sendPresenceHeartbeat(payload: {
  clientId: string
  roomId: string
  activity: PeerActivityKey
  subjectLabel?: string
}): Promise<{ self: MyStudyRoomState; onlineCount: number }> {
  const response = await post<
    ApiEnvelope<{ self: MyStudyRoomState; onlineCount: number }>
  >('/peers/presence', payload)
  return response.data.data
}

export function sendPresenceLeaveKeepalive(token: string, clientId: string) {
  if (!token || !clientId) return
  try {
    void fetch('/api/peers/presence/leave', {
      method: 'POST',
      keepalive: true,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-App-Protocol': String(clientProtocol),
      },
      body: JSON.stringify({ clientId }),
    })
  } catch {
    // Ignore unload transport failures.
  }
}

export async function optOutStudyRoom(): Promise<{
  self: MyStudyRoomState
  onlineCount: number
}> {
  const response = await post<
    ApiEnvelope<{ self: MyStudyRoomState; onlineCount: number }>
  >('/peers/opt-out', {})
  return response.data.data
}

export async function updatePeerProfile(patch: {
  avatar?: PeerAvatarId | ''
  mood?: PeerMoodId
}): Promise<{ self: MyStudyRoomState }> {
  const response = await post<ApiEnvelope<{ self: MyStudyRoomState }>>(
    '/peers/profile',
    patch,
  )
  return response.data.data
}

export async function sendRoomCheer(
  roomId: string,
  sticker: PeerStickerId,
): Promise<{ sent: boolean }> {
  const response = await post<ApiEnvelope<{ sent: boolean }>>(
    `/peers/rooms/${encodeURIComponent(roomId)}/cheer`,
    { sticker, clientId: getTabClientId() },
  )
  return response.data.data
}

export interface StudyRoomStreamHandlers {
  getRoomId: () => string
  getClientId: () => string
  getToken: () => string | null
  refreshToken: (failedToken?: string) => Promise<void>
  onConnectionChange: (connected: boolean) => void
  onReady: (payload: StudyRoomReadyPayload) => void
  onRoomSync: (payload: StudyRoomSyncPayload) => void
  onCheer: (payload: StudyRoomCheer) => void
  onOptOutDetected: () => void
}

export function createStudyRoomStream(
  handlers: StudyRoomStreamHandlers,
): () => void {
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

  const dispatchBlock = (
    rawBlock: string,
    activeToken: string,
  ): 'continue' | 'auth_expired' => {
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
    if (!dataLines.length) return 'continue'
    try {
      const parsed = JSON.parse(dataLines.join('\n'))
      if (eventName === 'ready') handlers.onReady(parsed)
      else if (eventName === 'room_sync') handlers.onRoomSync(parsed)
      else if (eventName === 'cheer') handlers.onCheer(parsed)
      else if (eventName === 'auth_expired') {
        void handlers.refreshToken(activeToken).catch(() => {})
        return 'auth_expired'
      }
    } catch {
      // Ignore malformed SSE payload.
    }
    return 'continue'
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

    const params = new URLSearchParams({
      roomId: handlers.getRoomId(),
      clientId: handlers.getClientId(),
    })

    try {
      const response = await fetch(`/api/peers/stream?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
          'X-App-Protocol': String(clientProtocol),
        },
        signal: controller.signal,
      })

      if (closed) return
      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || !contentType.includes('text/event-stream')) {
        if (contentType.includes('application/json')) {
          const body = (await response.json().catch(() => null)) as {
            code?: number
            data?: { type?: string }
          } | null
          if (closed) return
          const errType = body?.data?.type
          if (errType === 'not_opted_in') {
            handlers.onConnectionChange(false)
            handlers.onOptOutDetected()
            closed = true
            return
          }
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
        if (closed || done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split(/\r?\n\r?\n/)
        buffer = parts.pop() || ''
        for (const block of parts) {
          if (!block.trim()) continue
          const outcome = dispatchBlock(block, token)
          if (outcome === 'auth_expired') {
            controller?.abort()
            break
          }
        }
      }
    } catch {
      // Connection aborted or network interrupted.
    } finally {
      if (!closed) {
        handlers.onConnectionChange(false)
        scheduleReconnect()
      }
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
