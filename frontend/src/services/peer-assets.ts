import avatar01 from '@/assets/images/peers/avatars/avatar-01.svg'
import avatar02 from '@/assets/images/peers/avatars/avatar-02.svg'
import avatar03 from '@/assets/images/peers/avatars/avatar-03.svg'
import avatar04 from '@/assets/images/peers/avatars/avatar-04.svg'
import avatar05 from '@/assets/images/peers/avatars/avatar-05.svg'
import avatar06 from '@/assets/images/peers/avatars/avatar-06.svg'
import avatar07 from '@/assets/images/peers/avatars/avatar-07.svg'
import avatar08 from '@/assets/images/peers/avatars/avatar-08.svg'
import avatar09 from '@/assets/images/peers/avatars/avatar-09.svg'
import avatar10 from '@/assets/images/peers/avatars/avatar-10.svg'
import avatar11 from '@/assets/images/peers/avatars/avatar-11.svg'
import avatar12 from '@/assets/images/peers/avatars/avatar-12.svg'

import stickerCheer from '@/assets/images/peers/stickers/cheer.svg'
import stickerStudy from '@/assets/images/peers/stickers/study.svg'
import stickerIdea from '@/assets/images/peers/stickers/idea.svg'
import stickerCoffee from '@/assets/images/peers/stickers/coffee.svg'
import stickerPass from '@/assets/images/peers/stickers/pass.svg'
import stickerPraise from '@/assets/images/peers/stickers/praise.svg'
import stickerRelax from '@/assets/images/peers/stickers/relax.svg'
import stickerRest from '@/assets/images/peers/stickers/rest.svg'

import studyRoomLight from '@/assets/images/peers/illustrations/study-room-light.png'
import studyRoomDark from '@/assets/images/peers/illustrations/study-room-dark.png'

export type PeerAvatarId =
  | 'avatar-01'
  | 'avatar-02'
  | 'avatar-03'
  | 'avatar-04'
  | 'avatar-05'
  | 'avatar-06'
  | 'avatar-07'
  | 'avatar-08'
  | 'avatar-09'
  | 'avatar-10'
  | 'avatar-11'
  | 'avatar-12'

export type PeerMoodId = 'focus' | 'sprint' | 'recite' | 'review' | 'rest'

export type PeerStickerId =
  | 'cheer'
  | 'study'
  | 'idea'
  | 'coffee'
  | 'pass'
  | 'praise'
  | 'relax'
  | 'rest'

export type PeerActivityKey =
  | 'home'
  | 'memory'
  | 'practice'
  | 'view'
  | 'recitation'
  | 'search'
  | 'test'
  | 'star'
  | 'stat'
  | 'peers'
  | 'other'

export interface PeerAvatarOption {
  id: PeerAvatarId
  label: string
  src: string
}

export interface PeerMoodOption {
  id: PeerMoodId
  label: string
  icon: string
}

export interface PeerStickerOption {
  id: PeerStickerId
  label: string
  caption: string
  src: string
}

export const PEER_AVATARS: PeerAvatarOption[] = [
  { id: 'avatar-01', label: '晨光', src: avatar01 },
  { id: 'avatar-02', label: '图书馆', src: avatar02 },
  { id: 'avatar-03', label: '清风', src: avatar03 },
  { id: 'avatar-04', label: '咖啡桌', src: avatar04 },
  { id: 'avatar-05', label: '秋枫', src: avatar05 },
  { id: 'avatar-06', label: '笔记', src: avatar06 },
  { id: 'avatar-07', label: '夜灯', src: avatar07 },
  { id: 'avatar-08', label: '初柳', src: avatar08 },
  { id: 'avatar-09', label: '纸飞机', src: avatar09 },
  { id: 'avatar-10', label: '银杏', src: avatar10 },
  { id: 'avatar-11', label: '细雨', src: avatar11 },
  { id: 'avatar-12', label: '星夜', src: avatar12 },
]

export const PEER_MOODS: PeerMoodOption[] = [
  { id: 'focus', label: '专心刷题', icon: 'i-lucide-target' },
  { id: 'sprint', label: '冲刺期末', icon: 'i-lucide-flame' },
  { id: 'recite', label: '背诵打卡', icon: 'i-lucide-book-open-check' },
  { id: 'review', label: '错题复盘', icon: 'i-lucide-list-checks' },
  { id: 'rest', label: '短暂歇息', icon: 'i-lucide-coffee' },
]

export const PEER_STICKERS: PeerStickerOption[] = [
  { id: 'cheer', label: '加油冲刺', caption: '加油冲刺！', src: stickerCheer },
  { id: 'study', label: '一起刷题', caption: '一起刷题吧~', src: stickerStudy },
  { id: 'idea', label: '顿悟了', caption: '顿悟了！', src: stickerIdea },
  {
    id: 'coffee',
    label: '歇会儿',
    caption: '歇会儿喝杯水',
    src: stickerCoffee,
  },
  { id: 'pass', label: '期末稳过', caption: '期末稳过！', src: stickerPass },
  { id: 'praise', label: '太强了', caption: '太强了吧！', src: stickerPraise },
  { id: 'relax', label: '摸鱼回血', caption: '摸鱼五分钟', src: stickerRelax },
  { id: 'rest', label: '早点休息', caption: '早点休息哦', src: stickerRest },
]

export const PEER_ILLUSTRATIONS = {
  welcome: {
    light: studyRoomLight,
    dark: studyRoomDark,
    alt: '线上自习室人物立绘',
  },
  quiet: {
    light: studyRoomLight,
    dark: studyRoomDark,
    alt: '安静自习人物立绘',
  },
  chatEmpty: {
    light: studyRoomLight,
    dark: studyRoomDark,
    alt: '公共自习室人物立绘',
  },
} as const

export const PEER_ACTIVITY_META: Record<
  PeerActivityKey,
  { label: string; icon: string }
> = {
  home: { label: '浏览引导页', icon: 'i-lucide-compass' },
  memory: { label: '记忆训练中', icon: 'i-lucide-brain' },
  practice: { label: '正在刷题', icon: 'i-lucide-pen-line' },
  view: { label: '正在看题', icon: 'i-lucide-book-open' },
  recitation: { label: '背诵区背书中', icon: 'i-lucide-highlighter' },
  search: { label: '正在搜题', icon: 'i-lucide-search' },
  test: { label: '模拟练习中', icon: 'i-lucide-clipboard-check' },
  star: { label: '复习收藏中', icon: 'i-lucide-bookmark' },
  stat: { label: '查看学习统计', icon: 'i-lucide-bar-chart-3' },
  peers: { label: '在自习室', icon: 'i-lucide-users' },
  other: { label: '在线复习中', icon: 'i-lucide-sparkles' },
}

export const STUDY_ROOM_NAME_PRESETS = [
  '高数期末冲刺房',
  '思修背诵打卡房',
  '无机化学刷题房',
  '图书馆静音自习',
  '早八冲刺小队',
]

const avatarMap = new Map<string, PeerAvatarOption>(
  PEER_AVATARS.map((item) => [item.id, item]),
)
const moodMap = new Map<string, PeerMoodOption>(
  PEER_MOODS.map((item) => [item.id, item]),
)
const stickerMap = new Map<string, PeerStickerOption>(
  PEER_STICKERS.map((item) => [item.id, item]),
)

export function defaultAvatarIdForKey(key: string): PeerAvatarId {
  let hash = 0
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return PEER_AVATARS[hash % PEER_AVATARS.length].id
}

export function getPeerAvatarSrc(
  avatarId?: string | null,
  fallbackKey = '',
): string {
  if (avatarId && avatarMap.has(avatarId)) {
    return avatarMap.get(avatarId)!.src
  }
  const fallbackId = defaultAvatarIdForKey(fallbackKey || 'peer')
  return avatarMap.get(fallbackId)!.src
}

export function getPeerMood(moodId?: string | null): PeerMoodOption {
  if (moodId && moodMap.has(moodId)) return moodMap.get(moodId)!
  return PEER_MOODS[0]
}

export function getPeerSticker(
  stickerId?: string | null,
): PeerStickerOption | undefined {
  if (!stickerId) return undefined
  return stickerMap.get(stickerId)
}

export function formatActivityLabel(
  activity: PeerActivityKey,
  subjectLabel?: string,
): string {
  const base = (PEER_ACTIVITY_META[activity] || PEER_ACTIVITY_META.other).label
  return subjectLabel ? `${base} · ${subjectLabel}` : base
}

export function routePathToActivity(path: string): PeerActivityKey {
  if (path === '/') return 'home'
  if (path.startsWith('/memory')) return 'memory'
  if (path.startsWith('/practice')) return 'practice'
  if (path.startsWith('/view')) return 'view'
  if (path.startsWith('/recitation')) return 'recitation'
  if (path.startsWith('/search')) return 'search'
  if (path.startsWith('/test')) return 'test'
  if (path.startsWith('/star')) return 'star'
  if (path.startsWith('/stat')) return 'stat'
  if (path.startsWith('/peers')) return 'peers'
  return 'other'
}
