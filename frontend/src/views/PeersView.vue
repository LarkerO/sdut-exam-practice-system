<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PeerAvatar from '@/components/peers/PeerAvatar.vue'
import PeerIllustration from '@/components/peers/PeerIllustration.vue'
import PeerStatusModal from '@/components/peers/PeerStatusModal.vue'
import StudyRoomListPanel from '@/components/peers/StudyRoomListPanel.vue'
import StudyRoomModal from '@/components/peers/StudyRoomModal.vue'
import StudyRoomStagePanel from '@/components/peers/StudyRoomStagePanel.vue'
import {
  getPeerMood,
  type PeerAvatarId,
  type PeerMoodId,
  type PeerStickerId,
} from '@/services/peer-assets'
import { DEFAULT_ROOM_ID, type StudyRoomSummary } from '@/services/peers'
import { useCardStore } from '@/stores/card'
import { usePeersStore } from '@/stores/peers'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const cardStore = useCardStore()
const peersStore = usePeersStore()

const statusModalOpen = ref(false)
const roomModalOpen = ref(false)
const roomModalMode = ref<'create' | 'rename'>('create')
const editingRoom = ref<StudyRoomSummary | null>(null)
const mobileShowStage = ref(true)

const isLogged = computed(() => userStore.readLogin())
const isAdmin = computed(() => (userStore.profile.permission ?? 0) >= 10)

function openLogin() {
  cardStore.closeAllCard()
  cardStore.showLoginCard = true
}

function openCreateRoom() {
  roomModalMode.value = 'create'
  editingRoom.value = null
  roomModalOpen.value = true
}

function openRenameRoom(room: StudyRoomSummary) {
  roomModalMode.value = 'rename'
  editingRoom.value = room
  roomModalOpen.value = true
}

async function handleRoomModalSubmit(payload: {
  name: string
  subjectLabel: string
}) {
  const ok =
    roomModalMode.value === 'create'
      ? await peersStore.createAndJoinRoom(payload.name, payload.subjectLabel)
      : editingRoom.value
        ? await peersStore.renameRoom(
            editingRoom.value.id,
            payload.name,
            payload.subjectLabel,
          )
        : false
  if (ok) {
    roomModalOpen.value = false
    mobileShowStage.value = true
  }
}

async function handleDissolveRoom(room: StudyRoomSummary) {
  await peersStore.dissolveRoom(room.id)
}

async function handleSelectRoom(roomId: string) {
  const ok = await peersStore.joinRoom(roomId)
  if (ok) mobileShowStage.value = true
}

async function handleSaveProfile(payload: {
  avatar: PeerAvatarId
  mood: PeerMoodId
}) {
  const ok = await peersStore.saveProfile(payload)
  if (ok) statusModalOpen.value = false
}

function handleSendCheer(sticker: PeerStickerId) {
  void peersStore.sendCheer(sticker)
}

onMounted(() => {
  peersStore.setPeersPageOpen(true)
  if (isLogged.value) {
    void peersStore.refreshLobby()
  } else {
    void peersStore.refreshSummary()
  }
})

watch(isLogged, (logged) => {
  if (logged) {
    void peersStore.refreshLobby()
  } else {
    void peersStore.refreshSummary()
  }
})

onBeforeUnmount(() => {
  peersStore.setPeersPageOpen(false)
})
</script>

<template>
  <div
    class="page-container-slide flex h-full min-h-0 flex-col overflow-hidden !p-4 sm:!p-5"
  >
    <!-- Guest or Logged-in Default Hidden Opt-in Hero -->
    <div
      v-if="!isLogged || !peersStore.isOptedIn"
      class="flex flex-1 items-center justify-center overflow-y-auto px-3 py-4 sm:px-6"
    >
      <div
        class="mx-auto grid w-full max-w-3xl grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10"
      >
        <div
          class="order-2 flex flex-col items-center text-center md:order-1 md:items-start md:text-left"
        >
          <div
            class="inline-flex items-center gap-2 rounded-full border border-(--border-color-base--darker) bg-(--color-surface-1) px-3 py-1 text-xs text-(--color-base--subtle)"
          >
            <span
              class="size-2 rounded-full"
              :class="
                peersStore.onlineCount > 0
                  ? 'bg-(--success-color)'
                  : 'bg-(--color-surface-4)'
              "
            />
            <span class="tabular-nums">
              {{
                peersStore.onlineCount > 0
                  ? `当前有 ${peersStore.onlineCount} 位同学在 ${peersStore.roomCount} 个公共自习室`
                  : '默认隐身 · 公共自习室随时欢迎加入'
              }}
            </span>
          </div>

          <h1
            class="mt-4 text-2xl font-semibold tracking-tight text-(--color-base--emphasized)"
          >
            公共自习室
          </h1>
          <p
            class="mt-2.5 max-w-md text-sm leading-7 text-(--color-base--subtle)"
          >
            <template v-if="!isLogged">
              登录后可按需主动加入综合大厅或创建可命名的公共自习室，与同学同步复习状态、互发预设加油贴纸；默认保持隐身，不公开信息也不建立实时连接。
            </template>
            <template v-else>
              你当前处于<strong>默认隐身状态</strong>：不会向任何人公开在线动态，也不建立后台实时连接。点击下方按钮主动加入或新建自习室，随时可一键退出回到隐身。
            </template>
          </p>

          <div
            class="mt-4 flex flex-wrap justify-center gap-2 md:justify-start"
          >
            <span
              class="inline-flex items-center gap-1.5 rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
            >
              <UIcon
                name="i-lucide-door-open"
                class="size-3.5 text-(--color-primary)"
              />
              可命名公共自习室
            </span>
            <span
              class="inline-flex items-center gap-1.5 rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
            >
              <UIcon
                name="i-lucide-sparkles"
                class="size-3.5 text-(--color-primary)"
              />
              预设加油贴纸
            </span>
            <span
              class="inline-flex items-center gap-1.5 rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
            >
              <UIcon
                name="i-lucide-shield-check"
                class="size-3.5 text-(--color-primary)"
              />
              默认隐身 · 无私信打扰
            </span>
          </div>

          <div
            v-if="isLogged && peersStore.rooms.length"
            class="mt-4 flex flex-wrap justify-center gap-1.5 md:justify-start"
          >
            <button
              v-for="room in peersStore.rooms.slice(0, 4)"
              :key="room.id"
              type="button"
              :disabled="peersStore.joining"
              class="inline-flex items-center gap-1.5 rounded-full border border-(--border-color-base--darker) bg-(--color-surface-1) px-3 py-1 text-xs text-(--color-base) transition-colors hover:border-(--color-primary) hover:text-(--color-primary) cursor-pointer"
              @click="handleSelectRoom(room.id)"
            >
              <span>{{ room.name }}</span>
              <span
                class="text-[11px] text-(--color-base--subtle) tabular-nums"
              >
                {{ room.memberCount }}人
              </span>
            </button>
          </div>

          <div
            class="mt-6 flex flex-wrap justify-center gap-2.5 md:justify-start"
          >
            <UButton
              v-if="!isLogged"
              color="primary"
              variant="solid"
              size="md"
              icon="i-lucide-log-in"
              @click="openLogin"
            >
              登录磨磨号，查看自习室
            </UButton>
            <template v-else>
              <UButton
                color="primary"
                variant="solid"
                size="md"
                icon="i-lucide-door-open"
                :loading="peersStore.joining"
                @click="handleSelectRoom(DEFAULT_ROOM_ID)"
              >
                加入综合自习大厅
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                size="md"
                icon="i-lucide-plus"
                @click="openCreateRoom"
              >
                新建命名自习室
              </UButton>
            </template>
          </div>
        </div>

        <div class="order-1 flex justify-center md:order-2">
          <PeerIllustration
            name="welcome"
            glow
            img-class="max-h-[46vh] h-64 sm:h-76 md:h-[400px] md:max-h-[58vh]"
          />
        </div>
      </div>

      <StudyRoomModal
        v-model:open="roomModalOpen"
        :mode="roomModalMode"
        :initial-name="editingRoom?.name"
        :initial-subject="editingRoom?.subjectLabel"
        :saving="peersStore.savingRoom"
        @submit="handleRoomModalSubmit"
      />
    </div>

    <!-- Opted-in Public Study Room Workspace -->
    <template v-else>
      <header
        class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-(--border-color-base) pb-3"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-lg font-semibold text-(--color-base--emphasized)">
              公共自习室
            </h1>
            <span
              class="inline-flex items-center gap-1.5 rounded-full bg-(--color-surface-2) px-2.5 py-0.5 text-xs font-medium text-(--color-base) tabular-nums"
            >
              <span class="size-1.5 rounded-full bg-(--success-color)" />
              全站 {{ peersStore.onlineCount }} 人自习中
            </span>
          </div>
          <p class="mt-0.5 text-xs text-(--color-base--subtle)">
            可自由切换或命名公共自习室，同房同步复习动态与预设加油贴纸
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="flex max-w-full items-center gap-2 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1.5 text-left transition-colors hover:border-(--border-color-base--darker) hover:bg-(--color-surface-2) cursor-pointer"
            @click="statusModalOpen = true"
          >
            <PeerAvatar
              :avatar="peersStore.self?.avatar"
              :uuid="peersStore.self?.memberId || ''"
              :alt="userStore.profile.nick || '我的头像'"
              size="sm"
              show-status
              online
            />
            <div class="min-w-0 max-w-36">
              <div
                class="truncate text-xs font-medium text-(--color-base--emphasized)"
              >
                {{ userStore.profile.nick || peersStore.self?.nick || '我' }}
              </div>
              <div class="truncate text-[11px] text-(--color-base--subtle)">
                {{ getPeerMood(peersStore.self?.mood).label }}
              </div>
            </div>
            <UIcon
              name="i-lucide-sliders-horizontal"
              class="size-3.5 shrink-0 text-(--color-base--subtle)"
            />
          </button>

          <UButton
            color="neutral"
            variant="outline"
            size="sm"
            icon="i-lucide-eye-off"
            @click="peersStore.optOut()"
          >
            退出隐身
          </UButton>
        </div>
      </header>

      <p
        v-if="peersStore.error"
        role="alert"
        class="mt-2 shrink-0 rounded-lg bg-(--color-surface-2) px-3 py-1.5 text-xs text-(--failed-color)"
      >
        {{ peersStore.error }}
      </p>

      <div class="flex min-h-0 flex-1 gap-4 overflow-hidden pt-3">
        <div
          class="h-full min-h-0 w-full flex-col lg:flex lg:w-72 lg:shrink-0 lg:border-r lg:border-(--border-color-base) lg:pr-4 xl:w-76"
          :class="mobileShowStage ? 'hidden lg:flex' : 'flex'"
        >
          <StudyRoomListPanel
            :rooms="peersStore.rooms"
            :active-room-id="peersStore.activeRoomId"
            :loading="peersStore.loading"
            :joining="peersStore.joining"
            @select="handleSelectRoom"
            @create="openCreateRoom"
            @refresh="peersStore.refreshRooms()"
          />
        </div>

        <div
          class="h-full min-h-0 min-w-0 flex-1 flex-col lg:flex"
          :class="mobileShowStage ? 'flex' : 'hidden lg:flex'"
        >
          <StudyRoomStagePanel
            :room="peersStore.activeRoom"
            :members="peersStore.members"
            :cheers="peersStore.cheers"
            :is-admin="isAdmin"
            :sending-cheer="peersStore.sendingCheer"
            @back="mobileShowStage = false"
            @rename="openRenameRoom"
            @dissolve="handleDissolveRoom"
            @send-cheer="handleSendCheer"
          />
        </div>
      </div>

      <PeerStatusModal
        v-model:open="statusModalOpen"
        :profile="peersStore.self"
        :saving="peersStore.savingProfile"
        @save="handleSaveProfile"
      />

      <StudyRoomModal
        v-model:open="roomModalOpen"
        :mode="roomModalMode"
        :initial-name="editingRoom?.name"
        :initial-subject="editingRoom?.subjectLabel"
        :saving="peersStore.savingRoom"
        @submit="handleRoomModalSubmit"
      />
    </template>
  </div>
</template>
