<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import PeerAvatar from './PeerAvatar.vue'
import PeerIllustration from './PeerIllustration.vue'
import {
  formatActivityLabel,
  getPeerMood,
  getPeerSticker,
  PEER_ACTIVITY_META,
  PEER_STICKERS,
  type PeerStickerId,
} from '@/services/peer-assets'
import type {
  StudyRoomCheer,
  StudyRoomMember,
  StudyRoomSummary,
} from '@/services/peers'

const props = defineProps<{
  room: StudyRoomSummary | null
  members: StudyRoomMember[]
  cheers: StudyRoomCheer[]
  isAdmin: boolean
  sendingCheer: boolean
}>()

const emit = defineEmits<{
  back: []
  rename: [room: StudyRoomSummary]
  dissolve: [room: StudyRoomSummary]
  sendCheer: [sticker: PeerStickerId]
}>()

const showStickers = ref(false)
const nowTick = ref(Date.now())
let clockTimer: number | undefined

onMounted(() => {
  clockTimer = window.setInterval(() => {
    nowTick.value = Date.now()
  }, 30_000)
})

onBeforeUnmount(() => {
  window.clearInterval(clockTimer)
})

const canManageRoom = computed(
  () =>
    Boolean(props.room) &&
    !props.room!.isDefault &&
    (props.room!.isOwner || props.isAdmin),
)

const recentCheers = computed(() => props.cheers.slice(-4).reverse())

function formatDuration(joinedAt: number): string {
  const mins = Math.max(0, Math.floor((nowTick.value - joinedAt) / 60_000))
  if (mins < 1) return '刚刚进入'
  if (mins < 60) return `已自习 ${mins} 分钟`
  const hours = Math.floor(mins / 60)
  const rem = mins % 60
  return rem ? `已自习 ${hours} 小时 ${rem} 分` : `已自习 ${hours} 小时`
}

function formatCheerTime(createdAt: number): string {
  const diffSec = Math.max(0, Math.floor((nowTick.value - createdAt) / 1000))
  if (diffSec < 60) return '刚刚'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}分钟前`
  return `${Math.floor(diffMin / 60)}小时前`
}

function handlePickSticker(stickerId: PeerStickerId) {
  if (props.sendingCheer) return
  showStickers.value = false
  emit('sendCheer', stickerId)
}
</script>

<template>
  <section class="flex h-full min-h-0 flex-col">
    <header
      class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-(--border-color-base) pb-3"
    >
      <div class="flex min-w-0 items-center gap-2">
        <UButton
          class="lg:hidden"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-arrow-left"
          aria-label="返回房间列表"
          @click="emit('back')"
        />
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h2
              class="truncate text-base font-semibold text-(--color-base--emphasized)"
            >
              {{ room?.name || '综合自习大厅' }}
            </h2>
            <span
              class="inline-flex items-center gap-1.5 rounded-full bg-(--color-surface-2) px-2 py-0.5 text-xs text-(--color-base) tabular-nums"
            >
              <span class="size-1.5 rounded-full bg-(--success-color)" />
              {{ members.length }} 人同房
            </span>
          </div>
          <p class="mt-0.5 truncate text-xs text-(--color-base--subtle)">
            {{ room?.subjectLabel || '全科目公共自习' }}
            <template v-if="room && !room.isDefault">
              · 由 {{ room.creatorName }} 创建
            </template>
          </p>
        </div>
      </div>

      <div v-if="canManageRoom && room" class="flex items-center gap-1.5">
        <UButton
          color="neutral"
          variant="ghost"
          size="xs"
          icon="i-lucide-pencil"
          @click="emit('rename', room)"
        >
          重命名
        </UButton>
        <UButton
          color="error"
          variant="ghost"
          size="xs"
          icon="i-lucide-trash-2"
          @click="emit('dissolve', room)"
        >
          解散
        </UButton>
      </div>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto py-4 pr-0.5">
      <div
        v-if="members.length"
        class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        <article
          v-for="member in members"
          :key="member.memberId"
          class="flex flex-col gap-2.5 rounded-[10px] border p-3.5 transition-colors"
          :class="
            member.isSelf
              ? 'border-(--color-primary)/40 bg-(--background-color-primary--hover)'
              : 'border-(--border-color-base) bg-(--color-surface-1)'
          "
        >
          <div class="flex items-center gap-3">
            <PeerAvatar
              :avatar="member.avatar"
              :uuid="member.memberId"
              :alt="member.nick"
              size="md"
              show-status
              online
            />
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span
                  class="truncate text-sm font-medium text-(--color-base--emphasized)"
                >
                  {{ member.nick }}
                </span>
                <span
                  v-if="member.isSelf"
                  class="shrink-0 rounded bg-(--color-primary)/15 px-1.5 py-0.5 text-[10px] font-medium text-(--color-primary)"
                >
                  我
                </span>
              </div>
              <div
                class="mt-0.5 inline-flex items-center gap-1 text-[11px] text-(--color-base--subtle)"
              >
                <UIcon
                  :name="getPeerMood(member.mood).icon"
                  class="size-3 text-(--color-primary)"
                />
                <span>{{ getPeerMood(member.mood).label }}</span>
              </div>
            </div>
          </div>

          <div
            class="flex items-center justify-between gap-2 border-t border-(--border-color-base) pt-2 text-xs text-(--color-base--subtle)"
          >
            <span class="flex min-w-0 items-center gap-1 truncate">
              <UIcon
                :name="
                  (
                    PEER_ACTIVITY_META[member.activity] ||
                    PEER_ACTIVITY_META.other
                  ).icon
                "
                class="size-3.5 shrink-0 text-(--color-primary)"
              />
              <span class="truncate">
                {{ formatActivityLabel(member.activity, member.subjectLabel) }}
              </span>
            </span>
            <span class="shrink-0 text-[11px] opacity-80 tabular-nums">
              {{ formatDuration(member.joinedAt) }}
            </span>
          </div>
        </article>
      </div>

      <div
        v-if="members.length <= 1"
        class="mt-6 flex flex-col items-center justify-center rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-6 py-6 text-center"
      >
        <PeerIllustration name="quiet" glow img-class="h-44 sm:h-52" />
        <p class="mt-3 text-sm font-medium text-(--color-base--emphasized)">
          {{
            members.length === 1
              ? '当前房间暂时只有你在安静自习'
              : '房间暂无同学加入'
          }}
        </p>
        <p
          class="mt-1 max-w-sm text-xs leading-relaxed text-(--color-base--subtle)"
        >
          你可以切去刷题、背诵或看题，页面会自动同步你的复习科目动态；也可以把房间名称告诉同学一起来打卡。
        </p>
      </div>
    </div>

    <footer class="shrink-0 border-t border-(--border-color-base) pt-3">
      <div
        v-if="recentCheers.length"
        class="mb-2.5 flex flex-wrap items-center gap-2"
      >
        <div
          v-for="item in recentCheers"
          :key="item.id"
          class="inline-flex items-center gap-1.5 rounded-full border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base)"
        >
          <img
            v-if="getPeerSticker(item.sticker)"
            :src="getPeerSticker(item.sticker)!.src"
            :alt="item.caption"
            class="size-4 object-contain"
          />
          <span class="font-medium">{{ item.senderNick }}</span>
          <span class="text-(--color-base--subtle)">{{ item.caption }}</span>
          <span class="text-[10px] text-(--color-base--subtle) opacity-75">
            {{ formatCheerTime(item.createdAt) }}
          </span>
        </div>
      </div>

      <div
        v-if="showStickers"
        class="mb-2.5 grid grid-cols-4 gap-2 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) p-2.5"
      >
        <button
          v-for="sticker in PEER_STICKERS"
          :key="sticker.id"
          type="button"
          class="flex flex-col items-center gap-1 rounded-lg p-2 transition-colors hover:bg-(--color-surface-2) cursor-pointer"
          :disabled="sendingCheer"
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

      <div class="flex flex-wrap items-center justify-between gap-2">
        <UButton
          size="xs"
          :color="showStickers ? 'primary' : 'neutral'"
          :variant="showStickers ? 'soft' : 'outline'"
          icon="i-lucide-sparkles"
          :loading="sendingCheer"
          @click="showStickers = !showStickers"
        >
          发送加油贴纸
        </UButton>
        <span class="text-[11px] text-(--color-base--subtle)">
          仅支持预设学习贴纸互动，无私信及自由聊天
        </span>
      </div>
    </footer>
  </section>
</template>
