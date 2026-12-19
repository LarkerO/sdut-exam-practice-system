import { get, type ApiEnvelope } from '@/api/api'
import { dbPromise, scopedKey, studyScope } from '@/idb/idb'
import {
  flushCollectionMarks,
  readCollection,
  type CollectionMark,
} from './collection-ledger'

export const inventoryIntroduction =
  '为了向您提供磨磨刷题系统的相关产品或服务，我们将严格依据法律法规以及遵循正当、合法、必要的原则。收集、处理和保护您的个人信息以及保护您的隐私安全。本清单将帮助您了解我们对您个人信息的收集、使用情况。'
export interface InformationItem {
  module: string
  category: string
  name: string
  purpose: string
  scenario: string
  count: string
  content: string
  lastCollected: string
  href?: string
}
export interface SharingItem {
  name: string
  entity: string
  type: string
  information: string
  purpose: string
  scenario: string
  method: string
  permissions: string
  rules: string
}
export const sharingItems: SharingItem[] = [
  {
    name: 'Microsoft Clarity',
    entity: 'Microsoft Corporation（微软公司）',
    type: '网站分析 SDK 收集',
    information:
      '页面浏览、点击和滚动等交互、会话与 Cookie 标识、浏览器和设备信息、网络请求信息；具体处理范围见微软规则。',
    purpose: '分析使用情况，改进页面体验与性能。',
    scenario: '生产环境中，您同意 Cookie 后启用；撤回后停止授权后续分析。',
    method: '浏览器加载 Clarity SDK，直接向微软服务发送分析数据。',
    permissions:
      '网络访问、Cookie 与浏览器存储；无需摄像头、麦克风、通讯录或精确定位权限。',
    rules: 'https://privacy.microsoft.com/zh-cn/privacystatement',
  },
  {
    name: 'Authing',
    entity: '北京蒸汽记忆科技有限公司',
    type: '第三方身份认证（OIDC）',
    information:
      '认证请求参数、回调地址、授权范围与状态标识；您在 Authing 登录页提交的账号凭据由其直接处理。本系统接收用户标识、昵称及授权提供的邮箱/手机号，联系方式仅保存脱敏展示标签。',
    purpose: '完成账号登录、身份校验与会话建立。',
    scenario: '您主动选择登录并在 Authing 完成认证时。',
    method:
      '浏览器跳转至 Authing 登录页，后端通过 HTTPS 交换授权码并获取身份信息。',
    permissions:
      '网络访问、认证所需 Cookie；OIDC 授权范围 openid profile email phone。',
    rules: 'https://www.authing.cn/privacy-policy.html',
  },
]
interface CloudSnapshot {
  generatedAt: string
  account: { uuid: string; nickname: string; label: string | null }
  collections: (CollectionMark & { category: string })[]
}
export interface InformationSnapshot {
  owner: string
  generatedAt: string
  cloudStatus: string
  items: InformationItem[]
}
export function calendarDay(value: string) {
  const date = new Date(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function collectionDetails(
  mark: CollectionMark | null | undefined,
  exists: boolean,
) {
  return {
    count: mark
      ? `${mark.count} 次${mark.legacy ? '（另有历史收集，次数未知）' : ''}`
      : exists
        ? '历史次数未知'
        : '0 次',
    lastCollected: mark?.lastCollectedAt
      ? calendarDay(mark.lastCollectedAt)
      : exists || mark?.legacy
        ? '已收集'
        : '未收集',
  }
}
const learningDefinitions = [
  {
    category: 'progress',
    name: '完成进度',
    purpose: '保存已完成题目并计算学习进度',
    scenario: '标记完成或同步进度时',
    page: '看题',
    href: '/view',
    content: '题目编号、课程、科目、题型及完成时间',
  },
  {
    category: 'wrong',
    name: '刷题错题',
    purpose: '提供刷题错题复习',
    scenario: '记录错题或同步时',
    page: '刷题',
    href: '/practice?wrongOnly=1',
    content: '题目编号、分类及收藏时间',
  },
  {
    category: 'favorite',
    name: '收藏题目',
    purpose: '保存手动收藏并提供复习',
    scenario: '收藏题目或同步时',
    page: '收藏',
    href: '/star',
    content: '题目编号、分类及收藏时间',
  },
  {
    category: 'attempts',
    name: '刷题与练习作答',
    purpose: '保存作答结果并展示统计',
    scenario: '提交作答或同步时',
    page: '统计',
    href: '/stat',
    content:
      '题目编号、作答时间、正确性、自评；作答内容另随刷题记录同步',
  },
  {
    category: 'annotations',
    name: '背诵标记与挖空',
    purpose: '恢复高亮、挖空与背诵进度',
    scenario: '添加或修改背诵标记时',
    page: '背诵区',
    href: '/recitation',
    content: '条目、文本片段、位置、标记类型、修改时间',
  },
  {
    category: 'memory',
    name: '记忆训练',
    purpose: '安排复习并计算记忆状态',
    scenario: '记忆模式作答、纠错或同步时',
    page: '记忆',
    href: '/memory',
    content: '题目编号、答案、结果、作答时间及派生记忆状态',
  },
] as const

export async function loadPersonalInformation(): Promise<InformationSnapshot> {
  const owner = studyScope()
  const token = localStorage.getItem('token')
  await flushCollectionMarks()
  let cloud: CloudSnapshot | undefined
  let cloudStatus =
    owner === 'guest'
      ? '当前为访客，仅展示本机数据；登录后可查看当前账号的云端清单。'
      : ''
  if (owner !== 'guest') {
    try {
      const response = await get<ApiEnvelope<CloudSnapshot>>(
        '/user/personal-information',
        undefined,
        { headers: { 'X-Study-User': owner } },
      )
      if (response.data.code !== 200) throw new Error('unavailable')
      cloud = response.data.data
      cloudStatus = '已获取当前账号云端清单。'
    } catch {
      cloudStatus =
        '云端清单暂不可用，请恢复网络或重新登录后重试；以下仅展示本机数据，不代表云端未收集。'
    }
  }
  const db = await dbPromise
  const [progress, wrong, favorites, attempts, memory, ojDrafts] =
    await Promise.all([
      db.get('user_progress', scopedKey('progress', owner)),
      db.get('star_questions', scopedKey('wrong', owner)),
      db.get('star_questions', scopedKey('favorite', owner)),
      db.countFromIndex('practice_attempts', 'owner', owner),
      db.countFromIndex('memory_attempts', 'owner', owner),
      db.countFromIndex('oj_drafts', 'owner', owner),
    ])
  let annotationCount = 0
  try {
    annotationCount = JSON.parse(
      localStorage.getItem('recitation_annotations:' + owner) || '[]',
    ).length
  } catch {
    /* Damaged legacy storage. */
  }
  const localExists: Record<string, boolean> = {
    progress: !!progress?.length,
    wrong: !!wrong?.items?.length,
    favorite: !!favorites?.items?.length,
    attempts: attempts > 0,
    annotations: annotationCount > 0,
    memory: memory > 0,
  }
  const items: InformationItem[] = []
  const cloudMark = (category: string) =>
    cloud?.collections.find((item) => item.category === category)
  function add(
    module: string,
    category: string,
    name: string,
    purpose: string,
    scenario: string,
    content: string,
    exists: boolean,
    mark?: CollectionMark | null,
    href?: string,
  ) {
    items.push({
      module,
      category,
      name,
      purpose,
      scenario,
      content,
      href,
      ...collectionDetails(mark, exists),
    })
  }
  let ojSummary: { total: number; latestAt: string | null } | null = null
  if (cloud && owner !== 'guest') {
    try {
      const ojResp = await get<
        ApiEnvelope<{ total: number; latestAt: string | null }>
      >('/oj/submissions/summary', undefined, {
        headers: { 'X-Study-User': owner },
      })
      if (ojResp.data.code === 200) ojSummary = ojResp.data.data
    } catch {
      /* OJ summary is optional when the endpoint is temporarily unreachable. */
    }
  }
  if (cloud) {
    add(
      '账号与云端服务',
      'account',
      '账号身份',
      '识别账号并建立登录状态',
      '通过 Authing 登录时',
      `用户编号：${cloud.account.uuid}；账号：${cloud.account.label || '未提供展示标签'}；身份提供方：Authing（不展示认证凭据）`,
      true,
      cloudMark('account'),
    )
    add(
      '账号与云端服务',
      'nickname',
      '昵称',
      '展示用户身份',
      '首次登录或修改昵称时',
      cloud.account.nickname,
      true,
      cloudMark('nickname'),
    )
    add(
      '账号与云端服务',
      'sessions',
      '登录会话',
      '保持登录并校验权限',
      '建立或刷新会话时',
      '暂不支持（安全凭据不展示）',
      !!cloudMark('sessions'),
      cloudMark('sessions'),
    )
    add(
      '账号与云端服务',
      'settings',
      '云端设置',
      '恢复账号学习偏好',
      '保存设置时',
      '前往“设置”查看',
      !!cloudMark('settings'),
      cloudMark('settings'),
      '/advanced',
    )
    add(
      '账号与云端服务',
      'peer_profile',
      '公共自习室状态与头像',
      '在您主动加入公共自习室后，向同房同学展示头像、预设学习状态及所在房间',
      '主动加入自习室或修改头像与状态时（默认隐身不公开）',
      '头像编号、预设状态标签、是否加入自习室、当前房间及更新时间；前往“自习室”查看',
      !!cloudMark('peer_profile'),
      cloudMark('peer_profile'),
      '/peers',
    )
    add(
      '账号与云端服务',
      'study_rooms',
      '创建的公共自习室',
      '记录您命名的公共自习室名称与所属科目，供同学共同加入复习',
      '主动新建或重命名公共自习室时（无人 30 分钟后自动清理）',
      '自习室名称、复习科目、创建与活跃时间；前往“自习室”查看',
      !!cloudMark('study_rooms'),
      cloudMark('study_rooms'),
      '/peers',
    )
    add(
      '云端学习记录',
      'sessions_attempts',
      '刷题与模拟测试记录',
      '跨设备续答和查看分析',
      '登录并开启自动对齐数据后',
      '题目快照、题序、作答与草稿（含模拟测试代码）、判题结果、用时与进度',
      !!cloudMark('sessions_attempts'),
      cloudMark('sessions_attempts'),
      '/practice/history',
    )
    add(
      '云端学习记录',
      'sessions_reading',
      '背题记录',
      '跨设备恢复阅读',
      '登录并开启自动对齐数据后',
      '科目、筛选、题序、已读题目编号、阅读位置与用时',
      !!cloudMark('sessions_reading'),
      cloudMark('sessions_reading'),
      '/view/history',
    )
    for (const item of learningDefinitions)
      add(
        '云端学习记录',
        item.category,
        item.name,
        item.purpose,
        item.scenario,
        `${item.content}；前往“${item.page}”查看`,
        !!cloudMark(item.category),
        cloudMark(item.category),
        item.href,
      )
    items.push({
      module: '云端学习记录',
      category: 'oj_submissions',
      name: '在线判题代码提交',
      purpose: '保存编程/数据库题代码、判题状态与历史记录',
      scenario: '在在线判题页面运行样例或提交判题时',
      content:
        '题目编号、提交模式、源代码、判题结果与得分；与普通刷题作答记录分开管理，可在“设置”中独立清除，注销账号时自动级联删除',
      count: ojSummary ? `${ojSummary.total} 条` : '暂未获取',
      lastCollected: ojSummary?.latestAt
        ? calendarDay(ojSummary.latestAt)
        : ojSummary
          ? '未收集'
          : '暂未获取',
      href: '/advanced',
    })
  }
  for (const item of learningDefinitions)
    add(
      '本机学习记录',
      item.category,
      item.name,
      item.purpose,
      item.scenario,
      `${item.content}；前往“${item.page}”查看`,
      localExists[item.category],
      readCollection(item.category, owner),
      item.href,
    )
  items.push({
    module: '本机学习记录',
    category: 'oj_drafts',
    name: '本机代码草稿',
    purpose: '防止刷新或切题丢失尚未提交的代码，并恢复在途判题轮询',
    scenario: '在判题编辑器中输入代码时（模拟测试的作答另随刷题记录同步）',
    content:
      '按用户、科目、题目、版本与会话隔离的代码草稿与在途提交编号；可在“设置”中独立清除',
    count: `${ojDrafts} 份`,
    lastCollected: ojDrafts > 0 ? '已保存' : '未保存',
    href: '/advanced',
  })
  const hasReading = Object.keys(localStorage).some((key) =>
    key.startsWith(`reading_session_v1:${owner}:`),
  )
  add(
    '本机偏好与会话',
    'reading',
    '阅读位置与筛选',
    '恢复阅读与筛选状态',
    '切换题目或保存阅读状态时',
    '课程、科目、题型、筛选项、顺序与阅读位置；前往“看题”查看',
    hasReading,
    readCollection('reading', owner),
    '/view',
  )
  add(
    '本机偏好与会话',
    'settings',
    '学习设置',
    '保存当前账号在本机的学习偏好',
    '保存或缓存学习设置时',
    '前往“设置”查看',
    !!localStorage.getItem('setting:' + owner),
    readCollection('settings', owner),
    '/advanced',
  )
  add(
    '本机偏好与会话',
    'device-preferences',
    '外观与设备偏好',
    '保持字体、字号、主题和界面偏好',
    '调整或初始化界面偏好时',
    '字体、字号、主题、侧栏及专注模式偏好；前往“设置”查看',
    [
      'study_fonts_v1',
      'study_font_size',
      'study_sidebar_hidden',
      'vueuse-color-scheme',
    ].some((key) => localStorage.getItem(key) !== null),
    null,
    '/advanced',
  )
  add(
    '本机偏好与会话',
    'sessions',
    '本机登录会话',
    '恢复登录并同步当前账号记录',
    '完成登录或刷新会话时',
    '暂不支持（安全凭据不展示）',
    owner !== 'guest' && !!token,
    null,
  )
  add(
    '隐私与使用分析',
    'consent',
    '协议提示与 Cookie 选择',
    '保存协议提示和分析授权选择',
    '首次提示或同意 Cookie 时',
    `协议提示：${localStorage.getItem('study_agreement_notice_v1') ? '已提示' : '未提示'}；Cookie：${localStorage.getItem('study_cookie_consent_v1') === 'true' ? '已同意' : '未同意'}`,
    !!localStorage.getItem('study_agreement_notice_v1') ||
      !!localStorage.getItem('study_cookie_consent_v1'),
    readCollection('consent', 'device'),
  )
  add(
    '隐私与使用分析',
    'analytics',
    'Clarity 使用分析',
    '分析页面使用情况并改进体验',
    '生产环境中同意 Cookie 后初始化 SDK 时',
    '暂不支持（本机仅记录 SDK 初始化；第三方实际接收次数与明细无法由本系统确认）',
    localStorage.getItem('study_cookie_consent_v1') === 'true',
    readCollection('analytics', 'device'),
  )
  if (
    owner !== studyScope() ||
    (cloud && localStorage.getItem('token') !== token)
  )
    throw new Error('账号已切换，请重新加载清单')
  return { owner, generatedAt: new Date().toISOString(), cloudStatus, items }
}
