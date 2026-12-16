import { createHmac } from 'node:crypto';

export const DEFAULT_ROOM_ID = 'hall';
export const DEFAULT_ROOM_NAME = '综合自习大厅';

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

export const ALLOWED_MOODS = {
  focus: '专心刷题',
  sprint: '冲刺期末',
  recite: '背诵打卡',
  review: '错题复盘',
  rest: '短暂歇息',
} as const;

export type PeerMoodId = keyof typeof ALLOWED_MOODS;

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
export const PRESENCE_REDIS_TTL_SECONDS = 80;
export const MIN_ROOM_NAME_LENGTH = 2;
export const MAX_ROOM_NAME_LENGTH = 20;
export const MAX_SUBJECT_LABEL_LENGTH = 64;
export const MAX_CUSTOM_ROOMS = 50;
export const ROOM_IDLE_EXPIRE_MS = 30 * 60 * 1000;
export const COALESCE_DELAY_MS = 3500;
export const COALESCE_MAX_WAIT_MS = 6500;

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const CLIENT_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;

export function isValidAvatarId(value: unknown): value is PeerAvatarId {
  return (
    typeof value === 'string' &&
    (ALLOWED_AVATARS as readonly string[]).includes(value)
  );
}

export function isValidMoodId(value: unknown): value is PeerMoodId {
  return typeof value === 'string' && value in ALLOWED_MOODS;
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

export function normalizeClientId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return CLIENT_ID_PATTERN.test(trimmed) ? trimmed : null;
}

export function isValidRoomId(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return value === DEFAULT_ROOM_ID || UUID_PATTERN.test(value);
}

export function defaultAvatarForKey(key: string): PeerAvatarId {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return ALLOWED_AVATARS[hash % ALLOWED_AVATARS.length];
}

export function resolveAvatar(
  memberKey: string,
  avatar?: string | null,
): PeerAvatarId {
  return isValidAvatarId(avatar) ? avatar : defaultAvatarForKey(memberKey);
}

export function computeMemberId(userUuid: string, secret: string): string {
  return createHmac('sha256', secret)
    .update(`study-room-member:${userUuid}`)
    .digest('hex')
    .slice(0, 16);
}

export interface StudyRoomMemberDto {
  memberId: string;
  nick: string;
  avatar: PeerAvatarId;
  mood: PeerMoodId;
  activity: PeerActivityKey;
  subjectLabel: string;
  roomId: string;
  joinedAt: number;
  lastActiveAt: number;
  isSelf: boolean;
}

export interface MyStudyRoomStateDto {
  memberId: string;
  nick: string;
  avatar: PeerAvatarId;
  mood: PeerMoodId;
  visible: boolean;
  roomId: string;
  activity: PeerActivityKey;
  subjectLabel: string;
  joinedAt: number;
  activeSessionCount: number;
}

export interface StudyRoomSummaryDto {
  id: string;
  name: string;
  subjectLabel: string;
  creatorName: string;
  memberCount: number;
  isDefault: boolean;
  isOwner: boolean;
  createdAt: number;
}

export interface StudyRoomCheerDto {
  id: string;
  seq: number;
  roomId: string;
  memberId: string;
  senderNick: string;
  senderAvatar: PeerAvatarId;
  sticker: PeerStickerId;
  caption: string;
  createdAt: number;
}
