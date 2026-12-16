<script setup lang="ts">
import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import PeerAvatar from './PeerAvatar.vue'
import PeerIllustration from './PeerIllustration.vue'
import { formatActivityLabel, PEER_ACTIVITY_META } from '@/services/peer-assets'
import type { PeerConversationSummary, PeerUserSummary } from '@/services/peers'

const props = defineProps<{
  onlinePeers: PeerUserSummary[]
  conversations: PeerConversationSummary[]
  selectedPeerUuid: string | null
  unreadTotal: number
  loadingOnline: boolean
  loadingConversations: boolean
}>()

const emit = defineEmits<{
  select: [peer: PeerUserSummary]
  refresh: []
}>()

const activeTab = ref<'online' | 'conversations'>('online')
const keyword = ref('')

const unreadByPeer = computed(() => {
  const map = new Map<string, number>()
  for (const item of props.conversations) {
    if (item.unreadCount > 0) map.set(item.peer.uuid, item.unreadCount)
  }
  return map
})

const filteredOnline = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return props.onlinePeers
  return props.onlinePeers.filter((peer) => {
    const activityText = formatActivityLabel(
      peer.activity,
      peer.subjectLabel,
    ).toLowerCase()
    return (
      peer.nick.toLowerCase().includes(q) ||
      peer.statusText.toLowerCase().includes(q) ||
      activityText.includes(q)
    )
  })
})

const filteredConversations = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return props.conversations
  return props.conversations.filter(
    (item) =>
      item.peer.nick.toLowerCase().includes(q) ||
      item.lastMessage.content.toLowerCase().includes(q),
  )
})

function formatRelativeTime(timestamp: number): string {
  const now = dayjs()
  const target = dayjs(timestamp)
  const diffMin = now.diff(target, 'minute')
  if (diffMin < 1) return '刚刚'
  if (diffMin < 60) return `${diffMin}分钟前`
  if (target.isSame(now, 'day')) return target.format('HH:mm')
  if (target.isSame(now.subtract(1, 'day'), 'day')) return '昨天'
  if (target.isSame(now, 'year')) return target.format('MM-DD')
  return target.format('YYYY-MM-DD')
}

function previewMessage(item: PeerConversationSummary): string {
  if (item.lastMessage.kind === 'sticker') {
    return `[贴纸] ${item.lastMessage.content}`
  }
  return item.lastMessage.content
}
</script>

<template>
  <aside class="flex h-full min-h-0 flex-col">
    <div
      class="mb-3 grid grid-cols-2 gap-1 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-2) p-1"
      role="tablist"
      aria-label="同学列表视图"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'online'"
        class="flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
        :class="
          activeTab === 'online'
            ? 'bg-(--color-surface-0) text-(--color-base--emphasized) shadow-xs'
            : 'text-(--color-base--subtle) hover:text-(--color-base)'
        "
        @click="activeTab = 'online'"
      >
        <span
          class="size-1.5 rounded-full bg-(--success-color)"
          aria-hidden="true"
        />
        <span>在线同学</span>
        <span class="tabular-nums text-[11px] opacity-80">
          {{ onlinePeers.length }}
        </span>
      </button>

      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'conversations'"
        class="flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
        :class="
          activeTab === 'conversations'
            ? 'bg-(--color-surface-0) text-(--color-base--emphasized) shadow-xs'
            : 'text-(--color-base--subtle) hover:text-(--color-base)'
        "
        @click="activeTab = 'conversations'"
      >
        <UIcon name="i-lucide-message-circle" class="size-3.5" />
        <span>最近消息</span>
        <span
          v-if="unreadTotal > 0"
          class="inline-flex min-w-4 items-center justify-center rounded-full bg-(--color-primary) px-1 text-[10px] font-semibold text-white tabular-nums"
        >
          {{ unreadTotal > 99 ? '99+' : unreadTotal }}
        </span>
      </button>
    </div>

    <div class="mb-3 flex items-center gap-1.5">
      <UInput
        v-model="keyword"
        icon="i-lucide-search"
        size="sm"
        placeholder="搜索同学昵称或状态…"
        class="min-w-0 flex-1"
      />
      <UButton
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-refresh-cw"
        :loading="loadingOnline || loadingConversations"
        aria-label="刷新列表"
        @click="emit('refresh')"
      />
    </div>

    <div class="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
      <template v-if="activeTab === 'online'">
        <button
          v-for="peer in filteredOnline"
          :key="peer.uuid"
          type="button"
          class="group flex w-full items-center gap-3 rounded-[10px] border p-2.5 text-left transition-colors cursor-pointer"
          :class="
            selectedPeerUuid === peer.uuid
              ? 'border-(--color-primary) bg-(--background-color-primary--hover)'
              : 'border-transparent hover:border-(--border-color-base) hover:bg-(--color-surface-2)'
          "
          @click="emit('select', peer)"
        >
          <PeerAvatar
            :avatar="peer.avatar"
            :uuid="peer.uuid"
            :alt="peer.nick"
            size="md"
            show-status
            :online="peer.online"
          />
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <div class="flex min-w-0 items-center gap-1.5">
                <span
                  class="truncate text-sm font-medium text-(--color-base--emphasized)"
                >
                  {{ peer.nick }}
                </span>
                <span
                  v-if="peer.isAdmin"
                  class="shrink-0 rounded bg-(--color-surface-2) px-1.5 py-0.5 text-[10px] text-(--color-base--subtle)"
                >
                  管理
                </span>
              </div>
              <span
                v-if="unreadByPeer.get(peer.uuid)"
                class="inline-flex min-w-4.5 shrink-0 items-center justify-center rounded-full bg-(--color-primary) px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums"
              >
                {{ unreadByPeer.get(peer.uuid) }}
              </span>
            </div>
            <div
              class="mt-0.5 flex items-center gap-1 truncate text-xs text-(--color-base--subtle)"
            >
              <UIcon
                :name="
                  (
                    PEER_ACTIVITY_META[peer.activity] ||
                    PEER_ACTIVITY_META.other
                  ).icon
                "
                class="size-3 shrink-0 text-(--color-primary)"
              />
              <span class="truncate">
                {{ formatActivityLabel(peer.activity, peer.subjectLabel) }}
              </span>
            </div>
            <p
              v-if="peer.statusText"
              class="mt-0.5 truncate text-[11px] text-(--color-base--subtle) opacity-85"
            >
              {{ peer.statusText }}
            </p>
          </div>
        </button>

        <div
          v-if="!filteredOnline.length && !loadingOnline"
          class="flex flex-col items-center justify-center px-3 py-8 text-center"
        >
          <PeerIllustration name="quiet" glow img-class="h-36" />
          <p class="mt-3 text-sm font-medium text-(--color-base--emphasized)">
            {{
              keyword.trim() ? '没有找到匹配的在线同学' : '自习室暂时只有你一位'
            }}
          </p>
          <p class="mt-1 text-xs leading-relaxed text-(--color-base--subtle)">
            {{
              keyword.trim()
                ? '换个关键词试试，或切到「最近消息」查找历史会话。'
                : '有同学登录学习后会立刻出现在这里，你也可以去「最近消息」给同学离线留言。'
            }}
          </p>
          <UButton
            v-if="!keyword.trim() && conversations.length > 0"
            class="mt-3"
            size="xs"
            color="neutral"
            variant="soft"
            @click="activeTab = 'conversations'"
          >
            查看最近消息
          </UButton>
        </div>
      </template>

      <template v-else>
        <button
          v-for="item in filteredConversations"
          :key="item.peer.uuid"
          type="button"
          class="group flex w-full items-center gap-3 rounded-[10px] border p-2.5 text-left transition-colors cursor-pointer"
          :class="
            selectedPeerUuid === item.peer.uuid
              ? 'border-(--color-primary) bg-(--background-color-primary--hover)'
              : 'border-transparent hover:border-(--border-color-base) hover:bg-(--color-surface-2)'
          "
          @click="emit('select', item.peer)"
        >
          <PeerAvatar
            :avatar="item.peer.avatar"
            :uuid="item.peer.uuid"
            :alt="item.peer.nick"
            size="md"
            show-status
            :online="item.peer.online"
          />
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span
                class="truncate text-sm font-medium text-(--color-base--emphasized)"
              >
                {{ item.peer.nick }}
              </span>
              <span
                class="shrink-0 text-[11px] text-(--color-base--subtle) tabular-nums"
              >
                {{ formatRelativeTime(item.lastMessage.createdAt) }}
              </span>
            </div>
            <div class="mt-0.5 flex items-center justify-between gap-2">
              <p class="truncate text-xs text-(--color-base--subtle)">
                {{ previewMessage(item) }}
              </p>
              <span
                v-if="item.unreadCount > 0"
                class="inline-flex min-w-4.5 shrink-0 items-center justify-center rounded-full bg-(--color-primary) px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums"
              >
                {{ item.unreadCount > 99 ? '99+' : item.unreadCount }}
              </span>
            </div>
          </div>
        </button>

        <div
          v-if="!filteredConversations.length && !loadingConversations"
          class="flex flex-col items-center justify-center px-3 py-8 text-center"
        >
          <PeerIllustration name="chatEmpty" glow img-class="h-36" />
          <p class="mt-3 text-sm font-medium text-(--color-base--emphasized)">
            {{ keyword.trim() ? '未找到匹配的会话' : '还没有私信记录' }}
          </p>
          <p class="mt-1 text-xs leading-relaxed text-(--color-base--subtle)">
            从「在线同学」里挑一位正在复习的小伙伴，打个招呼吧。
          </p>
          <UButton
            v-if="!keyword.trim()"
            class="mt-3"
            size="xs"
            color="primary"
            variant="soft"
            @click="activeTab = 'online'"
          >
            看看谁在线
          </UButton>
        </div>
      </template>
    </div>
  </aside>
</template>
