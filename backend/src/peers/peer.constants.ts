export const ALLOWED_AVATARS = [
  'avatar-01',
  'avatar-02',
  'avatar-03',
  'avatar-04',
  'avatar-05',
  'avatar-06',
  'avatar-07',
  'avatar-08',
  'avatar-09',
  'avatar-10',
  'avatar-11',
  'avatar-12',
] as const;

export type PeerAvatarId = (typeof ALLOWED_AVATARS)[number];

export const ALLOWED_STICKERS = {
  cheer: '加油冲刺！',
  study: '一起刷题吧~',
  idea: '顿悟了！',
  coffee: '歇会儿喝杯水',
  pass: '期末稳过！',
  praise: '太强了吧！',
  relax: '摸鱼五分钟',
  rest: '早点休息哦',
} as const;

export type PeerStickerId = keyof typeof ALLOWED_STICKERS;

export const ALLOWED_ACTIVITIES = [
  'home',
  'memory',
  'practice',
  'view',
  'recitation',
  'search',
  'test',
  'star',
  'stat',
  'peers',
  'other',
] as const;

export type PeerActivityKey = (typeof ALLOWED_ACTIVITIES)[number];

export const PRESENCE_TTL_MS = 65_000;
export const PRESENCE_REDIS_TTL_SECONDS = 75;
export const MAX_MESSAGE_LENGTH = 500;
export const MAX_STICKER_CAPTION_LENGTH = 120;
export const MAX_STATUS_TEXT_LENGTH = 40;
export const MAX_SUBJECT_LABEL_LENGTH = 64;

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidAvatarId(value: unknown): value is PeerAvatarId {
  return (
    typeof value === 'string' &&
    (ALLOWED_AVATARS as readonly string[]).includes(value)
  );
}

export function isValidStickerId(value: unknown): value is PeerStickerId {
  return typeof value === 'string' && value in ALLOWED_STICKERS;
}

export function normalizeActivity(value: unknown): PeerActivityKey {
  if (
    typeof value === 'string' &&
    (ALLOWED_ACTIVITIES as readonly string[]).includes(value)
  ) {
    return value as PeerActivityKey;
  }
  return 'other';
}

export function defaultAvatarForUuid(uuid: string): PeerAvatarId {
  let hash = 0;
  for (let i = 0; i < uuid.length; i += 1) {
    hash = (hash * 31 + uuid.charCodeAt(i)) >>> 0;
  }
  return ALLOWED_AVATARS[hash % ALLOWED_AVATARS.length];
}

export function resolveAvatar(
  uuid: string,
  avatar?: string | null,
): PeerAvatarId {
  return isValidAvatarId(avatar) ? avatar : defaultAvatarForUuid(uuid);
}

export interface PeerUserSummary {
  uuid: string;
  nick: string;
  avatar: PeerAvatarId;
  statusText: string;
  activity: PeerActivityKey;
  subjectLabel: string;
  online: boolean;
  lastActiveAt: number;
  isAdmin: boolean;
}

export interface MyPeerProfileDto extends PeerUserSummary {
  visible: boolean;
}

export interface PeerMessageDto {
  id: string;
  senderUuid: string;
  recipientUuid: string;
  kind: 'text' | 'sticker';
  content: string;
  sticker: PeerStickerId | null;
  createdAt: number;
  readAt: number | null;
}

export interface PeerConversationSummaryDto {
  peer: PeerUserSummary;
  lastMessage: PeerMessageDto;
  unreadCount: number;
}
