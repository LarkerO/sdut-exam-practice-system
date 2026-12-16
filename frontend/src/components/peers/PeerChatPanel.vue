<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import dayjs from 'dayjs'
import PeerAvatar from './PeerAvatar.vue'
import PeerIllustration from './PeerIllustration.vue'
import {
  formatActivityLabel,
  getPeerSticker,
  PEER_STICKERS,
  QUICK_GREETINGS,
  type PeerStickerId,
} from '@/services/peer-assets'
import type { PeerMessage, PeerUserSummary } from '@/services/peers'

const props = defineProps<{
  myUuid: string
  myAvatar?: string | null
  peer: PeerUserSummary | null
  messages: PeerMessage[]
  hasMore: boolean
  loading: boolean
  loadingMore: boolean
  sending: boolean
}>()

const emit = defineEmits<{
  back: []
  sendText: [content: string, onSuccess: () => void]
  sendSticker: [sticker: PeerStickerId]
  loadMore: []
}>()

const draft = ref('')
const showStickers = ref(false)
const scrollBox = ref<HTMLElement | null>(null)
let isLoadingOlder = false

function scrollToBottom(behavior: ScrollBehavior = 'auto') {
  const el = scrollBox.value
  if (!el) return
  el.scrollTo({ top: el.scrollHeight, behavior })
}

watch(
  () => props.peer?.uuid,
  () => {
    showStickers.value = false
    void nextTick(() => scrollToBottom('auto'))
  },
)

watch(
  () => props.messages.length,
  (nextLen, prevLen) => {
    if (isLoadingOlder) {
      isLoadingOlder = false
      return
    }
    if (nextLen > (prevLen || 0)) {
      void nextTick(() => scrollToBottom(prevLen ? 'smooth' : 'auto'))
    }
  },
)

async function handleLoadMore() {
  const el = scrollBox.value
  const previousHeight = el?.scrollHeight || 0
  isLoadingOlder = true
  emit('loadMore')
  await nextTick()
  if (el) {
    const delta = el.scrollHeight - previousHeight
    if (delta > 0) el.scrollTop += delta
  }
}

function handleSendText() {
  const text = draft.value.trim()
  if (!text || props.sending) return
  emit('sendText', text, () => {
    draft.value = ''
    showStickers.value = false
  })
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  event.preventDefault()
  handleSendText()
}

function handleQuickGreeting(text: string) {
  if (props.sending) return
  emit('sendText', text, () => {})
}

function handlePickSticker(stickerId: PeerStickerId) {
  if (props.sending) return
  showStickers.value = false
  emit('sendSticker', stickerId)
}

function shouldShowDivider(index: number): boolean {
  if (index === 0) return true
  const prev = props.messages[index - 1]
  const current = props.messages[index]
  return current.createdAt - prev.createdAt > 5 * 60 * 1000
}

function formatMessageTime(timestamp: number): string {
  const now = dayjs()
  const target = dayjs(timestamp)
  if (target.isSame(now, 'day')) return target.format('HH:mm')
  if (target.isSame(now.subtract(1, 'day'), 'day')) {
    return `昨天 ${target.format('HH:mm')}`
  }
  if (target.isSame(now, 'year')) return target.format('MM-DD HH:mm')
  return target.format('YYYY-MM-DD HH:mm')
}
</script>

<template>
  <section class="flex h-full min-h-0 flex-col">
    <div
      v-if="!peer"
      class="flex h-full flex-col items-center justify-center px-6 text-center"
    >
      <PeerIllustration
        name="chatEmpty"
        glow
        img-class="h-56 sm:h-64 max-h-[42vh]"
      />
      <h2 class="mt-3 text-base font-semibold text-(--color-base--emphasized)">
        选择一位同学开始交流
      </h2>
      <p
        class="mt-1.5 max-w-sm text-sm leading-relaxed text-(--color-base--subtle)"
      >
        和同时在线的同学打个招呼、分享复习进度或互发加油贴纸；对方离线时也能留言，登录即可收到。
      </p>
    </div>

    <template v-else>
      <header
        class="flex shrink-0 items-center justify-between gap-3 border-b border-(--border-color-base) pb-3"
      >
        <div class="flex min-w-0 items-center gap-2.5">
          <UButton
            class="lg:hidden"
            color="neutral"
            variant="ghost"
            size="sm"
            icon="i-lucide-arrow-left"
            aria-label="返回同学列表"
            @click="emit('back')"
          />
          <PeerAvatar
            :avatar="peer.avatar"
            :uuid="peer.uuid"
            :alt="peer.nick"
            size="md"
            show-status
            :online="peer.online"
          />
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h2
                class="truncate text-sm font-semibold text-(--color-base--emphasized)"
              >
                {{ peer.nick }}
              </h2>
              <span
                v-if="peer.isAdmin"
                class="shrink-0 rounded bg-(--color-surface-2) px-1.5 py-0.5 text-[10px] text-(--color-base--subtle)"
              >
                管理
              </span>
            </div>
            <p class="truncate text-xs text-(--color-base--subtle)">
              <template v-if="peer.online">
                <span class="text-(--success-color)">在线</span>
                · {{ formatActivityLabel(peer.activity, peer.subjectLabel) }}
              </template>
              <template v-else> 当前离线 · 支持留言 </template>
              <template v-if="peer.statusText">
                · {{ peer.statusText }}
              </template>
            </p>
          </div>
        </div>
      </header>

      <div
        ref="scrollBox"
        class="min-h-0 flex-1 space-y-3 overflow-y-auto px-1 py-4 sm:px-2"
      >
        <div v-if="hasMore" class="flex justify-center">
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            :loading="loadingMore"
            @click="handleLoadMore"
          >
            加载更早消息
          </UButton>
        </div>

        <div
          v-if="loading && !messages.length"
          class="flex items-center justify-center py-10 text-sm text-(--color-base--subtle)"
        >
          正在加载消息…
        </div>

        <div
          v-else-if="!messages.length"
          class="mx-auto flex max-w-md flex-col items-center rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-5 py-6 text-center"
        >
          <PeerAvatar
            :avatar="peer.avatar"
            :uuid="peer.uuid"
            :alt="peer.nick"
            size="lg"
            show-status
            :online="peer.online"
          />
          <p class="mt-2.5 text-sm font-medium text-(--color-base--emphasized)">
            和 {{ peer.nick }} 开始对话
          </p>
          <p class="mt-1 text-xs text-(--color-base--subtle)">
            {{
              peer.statusText ||
              (peer.online
                ? `对方${formatActivityLabel(peer.activity, peer.subjectLabel)}`
                : '留个言，对方下次上线就能看到')
            }}
          </p>
          <div class="mt-4 flex flex-wrap justify-center gap-1.5">
            <button
              v-for="text in QUICK_GREETINGS"
              :key="text"
              type="button"
              class="rounded-full border border-(--border-color-base--darker) bg-(--color-surface-0) px-3 py-1 text-xs text-(--color-base) transition-colors hover:border-(--color-primary) hover:text-(--color-primary) cursor-pointer"
              @click="handleQuickGreeting(text)"
            >
              {{ text }}
            </button>
          </div>
        </div>

        <template v-for="(msg, index) in messages" :key="msg.id">
          <div v-if="shouldShowDivider(index)" class="flex justify-center py-1">
            <span
              class="rounded-full bg-(--color-surface-2) px-2.5 py-0.5 text-[11px] text-(--color-base--subtle) tabular-nums"
            >
              {{ formatMessageTime(msg.createdAt) }}
            </span>
          </div>

          <div
            class="flex items-end gap-2"
            :class="msg.senderUuid === myUuid ? 'flex-row-reverse' : 'flex-row'"
          >
            <PeerAvatar
              :avatar="msg.senderUuid === myUuid ? myAvatar : peer.avatar"
              :uuid="msg.senderUuid"
              :alt="msg.senderUuid === myUuid ? '我' : peer.nick"
              size="sm"
            />
            <div
              class="flex max-w-[78%] flex-col sm:max-w-[70%]"
              :class="msg.senderUuid === myUuid ? 'items-end' : 'items-start'"
            >
              <div
                v-if="msg.kind === 'sticker' && getPeerSticker(msg.sticker)"
                class="flex flex-col items-center gap-1.5 rounded-[12px] border px-4 py-3"
                :class="
                  msg.senderUuid === myUuid
                    ? 'border-(--color-primary)/30 bg-(--background-color-primary--hover)'
                    : 'border-(--border-color-base) bg-(--color-surface-1)'
                "
              >
                <img
                  :src="getPeerSticker(msg.sticker)!.src"
                  :alt="msg.content"
                  class="size-14 object-contain"
                />
                <span class="text-xs font-medium text-(--color-base)">
                  {{ msg.content }}
                </span>
              </div>
              <div
                v-else
                class="rounded-2xl px-3.5 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap"
                :class="
                  msg.senderUuid === myUuid
                    ? 'rounded-br-sm bg-(--color-primary) text-white'
                    : 'rounded-bl-sm border border-(--border-color-base) bg-(--color-surface-2) text-(--color-base)'
                "
              >
                {{ msg.content }}
              </div>

              <span
                v-if="msg.senderUuid === myUuid"
                class="mt-0.5 flex items-center gap-0.5 text-[10px] text-(--color-base--subtle) opacity-75"
              >
                <UIcon
                  :name="msg.readAt ? 'i-lucide-check-check' : 'i-lucide-check'"
                  class="size-3"
                  :class="msg.readAt ? 'text-(--color-primary)' : ''"
                />
                {{ msg.readAt ? '已读' : '已送达' }}
              </span>
            </div>
          </div>
        </template>
      </div>

      <footer class="shrink-0 border-t border-(--border-color-base) pt-3">
        <div
          v-if="showStickers"
          class="mb-2.5 grid grid-cols-4 gap-2 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) p-2.5"
        >
          <button
            v-for="sticker in PEER_STICKERS"
            :key="sticker.id"
            type="button"
            class="flex flex-col items-center gap-1 rounded-lg p-2 transition-colors hover:bg-(--color-surface-2) cursor-pointer"
            :disabled="sending"
            @click="handlePickSticker(sticker.id)"
          >
            <img
              :src="sticker.src"
              :alt="sticker.label"
              class="size-9 object-contain"
            />
            <span class="text-[11px] text-(--color-base--subtle)">
              {{ sticker.label }}
            </span>
          </button>
        </div>

        <div class="mb-2 flex items-center justify-between gap-2">
          <UButton
            size="xs"
            :color="showStickers ? 'primary' : 'neutral'"
            :variant="showStickers ? 'soft' : 'ghost'"
            icon="i-lucide-smile-plus"
            @click="showStickers = !showStickers"
          >
            学习贴纸
          </UButton>
          <span class="text-[11px] text-(--color-base--subtle) tabular-nums">
            <template v-if="draft.length > 0"
              >{{ draft.length }} / 500 ·
            </template>
            Enter 发送 · Shift+Enter 换行
          </span>
        </div>

        <div class="flex items-end gap-2">
          <UTextarea
            v-model="draft"
            :rows="1"
            autoresize
            :maxrows="4"
            maxlength="500"
            size="md"
            placeholder="给同学发条消息…"
            class="min-w-0 flex-1"
            @keydown="handleKeydown"
          />
          <UButton
            color="primary"
            variant="solid"
            size="md"
            icon="i-lucide-send"
            :loading="sending"
            :disabled="!draft.trim() || sending"
            @click="handleSendText"
          >
            发送
          </UButton>
        </div>
      </footer>
    </template>
  </section>
</template>
