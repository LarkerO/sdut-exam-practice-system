<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PeerAvatar from '@/components/peers/PeerAvatar.vue'
import PeerChatPanel from '@/components/peers/PeerChatPanel.vue'
import PeerIllustration from '@/components/peers/PeerIllustration.vue'
import PeerListPanel from '@/components/peers/PeerListPanel.vue'
import PeerStatusModal from '@/components/peers/PeerStatusModal.vue'
import type { PeerAvatarId, PeerStickerId } from '@/services/peer-assets'
import type { PeerUserSummary } from '@/services/peers'
import { useCardStore } from '@/stores/card'
import { usePeersStore } from '@/stores/peers'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const userStore = useUserStore()
const cardStore = useCardStore()
const peersStore = usePeersStore()

const statusModalOpen = ref(false)
const isLogged = computed(() => userStore.readLogin())

function openLogin() {
  cardStore.closeAllCard()
  cardStore.showLoginCard = true
}

function handleSelectPeer(peer: PeerUserSummary) {
  void peersStore.selectPeer(peer.uuid, peer)
}

async function handleSendText(content: string, onSuccess: () => void) {
  const ok = await peersStore.sendText(content)
  if (ok) onSuccess()
}

function handleSendSticker(sticker: PeerStickerId) {
  void peersStore.sendSticker(sticker)
}

async function handleSaveProfile(payload: {
  avatar: PeerAvatarId
  statusText: string
  visible: boolean
}) {
  const ok = await peersStore.saveProfile(payload)
  if (ok) statusModalOpen.value = false
}

function syncTargetFromQuery() {
  if (!isLogged.value) return
  const target = typeof route.query.to === 'string' ? route.query.to.trim() : ''
  if (target && target !== userStore.profile.uuid) {
    void peersStore.selectPeer(target)
  }
}

onMounted(() => {
  peersStore.setPeersPageOpen(true)
  if (isLogged.value) {
    void peersStore.refreshAll().then(syncTargetFromQuery)
  } else {
    void peersStore.refreshGuestSummary()
  }
})

watch(isLogged, (logged) => {
  if (logged) {
    void peersStore.refreshAll().then(syncTargetFromQuery)
  } else {
    void peersStore.refreshGuestSummary()
  }
})

watch(() => route.query.to, syncTargetFromQuery)

onBeforeUnmount(() => {
  peersStore.setPeersPageOpen(false)
})
</script>

<template>
  <div
    class="page-container-slide flex h-full min-h-0 flex-col overflow-hidden !p-4 sm:!p-5"
  >
    <div
      v-if="!isLogged"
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
                  ? `当前有 ${peersStore.onlineCount} 位同学正在线上自习`
                  : '线上自习室随时欢迎你的加入'
              }}
            </span>
          </div>

          <h1
            class="mt-4 text-2xl font-semibold tracking-tight text-(--color-base--emphasized)"
          >
            在线同学与自习室私信
          </h1>
          <p
            class="mt-2.5 max-w-md text-sm leading-7 text-(--color-base--subtle)"
          >
            登录磨磨号后，可以查看同时在线复习的同学、交换学习贴纸与私信交流；如需安静刷题，也可随时一键切换隐身模式。
          </p>

          <div
            class="mt-4 flex flex-wrap justify-center gap-2 md:justify-start"
          >
            <span
              class="inline-flex items-center gap-1.5 rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
            >
              <UIcon
                name="i-lucide-users"
                class="size-3.5 text-(--color-primary)"
              />
              实时复习动态
            </span>
            <span
              class="inline-flex items-center gap-1.5 rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
            >
              <UIcon
                name="i-lucide-message-circle"
                class="size-3.5 text-(--color-primary)"
              />
              私信与学习贴纸
            </span>
            <span
              class="inline-flex items-center gap-1.5 rounded-lg border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
            >
              <UIcon
                name="i-lucide-eye-off"
                class="size-3.5 text-(--color-primary)"
              />
              支持随时隐身
            </span>
          </div>

          <div
            class="mt-6 flex flex-wrap justify-center gap-2.5 md:justify-start"
          >
            <UButton
              color="primary"
              variant="solid"
              size="md"
              icon="i-lucide-log-in"
              @click="openLogin"
            >
              登录磨磨号，加入自习室
            </UButton>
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
    </div>

    <template v-else>
      <header
        class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-(--border-color-base) pb-3"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-lg font-semibold text-(--color-base--emphasized)">
              在线同学
            </h1>
            <span
              class="inline-flex items-center gap-1.5 rounded-full bg-(--color-surface-2) px-2.5 py-0.5 text-xs font-medium text-(--color-base) tabular-nums"
            >
              <span
                class="size-1.5 rounded-full"
                :class="
                  peersStore.onlineCount > 0
                    ? 'bg-(--success-color)'
                    : 'bg-(--color-surface-4)'
                "
              />
              {{ peersStore.onlineCount }} 人在线
            </span>
            <span
              v-if="peersStore.self && !peersStore.self.visible"
              class="inline-flex items-center gap-1 rounded-full border border-(--border-color-base--darker) px-2 py-0.5 text-[11px] text-(--color-base--subtle)"
            >
              <UIcon name="i-lucide-eye-off" class="size-3" />
              隐身中
            </span>
          </div>
          <p class="mt-0.5 text-xs text-(--color-base--subtle)">
            和同时在线复习的同学互相打气、讨论题目
          </p>
        </div>

        <button
          type="button"
          class="flex max-w-full items-center gap-2.5 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1.5 text-left transition-colors hover:border-(--border-color-base--darker) hover:bg-(--color-surface-2) cursor-pointer"
          @click="statusModalOpen = true"
        >
          <PeerAvatar
            :avatar="peersStore.self?.avatar"
            :uuid="userStore.profile.uuid"
            :alt="userStore.profile.nick || '我的头像'"
            size="sm"
            show-status
            :online="peersStore.self ? peersStore.self.visible : true"
          />
          <div class="min-w-0 max-w-40">
            <div
              class="truncate text-xs font-medium text-(--color-base--emphasized)"
            >
              {{ userStore.profile.nick || peersStore.self?.nick || '我' }}
            </div>
            <div class="truncate text-[11px] text-(--color-base--subtle)">
              {{ peersStore.self?.statusText || '设置头像与学习状态' }}
            </div>
          </div>
          <UIcon
            name="i-lucide-sliders-horizontal"
            class="size-3.5 shrink-0 text-(--color-base--subtle)"
          />
        </button>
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
          class="h-full min-h-0 w-full flex-col lg:flex lg:w-76 lg:shrink-0 lg:border-r lg:border-(--border-color-base) lg:pr-4 xl:w-80"
          :class="peersStore.selectedPeerUuid ? 'hidden lg:flex' : 'flex'"
        >
          <PeerListPanel
            :online-peers="peersStore.onlinePeers"
            :conversations="peersStore.conversations"
            :selected-peer-uuid="peersStore.selectedPeerUuid"
            :unread-total="peersStore.unreadTotal"
            :loading-online="peersStore.loadingOnline"
            :loading-conversations="peersStore.loadingConversations"
            @select="handleSelectPeer"
            @refresh="peersStore.refreshAll()"
          />
        </div>

        <div
          class="h-full min-h-0 min-w-0 flex-1 flex-col lg:flex"
          :class="peersStore.selectedPeerUuid ? 'flex' : 'hidden lg:flex'"
        >
          <PeerChatPanel
            :my-uuid="userStore.profile.uuid"
            :my-avatar="peersStore.self?.avatar"
            :peer="peersStore.activePeer"
            :messages="peersStore.activeMessages"
            :has-more="peersStore.activeHasMore"
            :loading="peersStore.loadingMessages"
            :loading-more="peersStore.loadingMore"
            :sending="peersStore.sending"
            @back="peersStore.clearSelectedPeer()"
            @send-text="handleSendText"
            @send-sticker="handleSendSticker"
            @load-more="peersStore.loadEarlierMessages()"
          />
        </div>
      </div>

      <PeerStatusModal
        v-model:open="statusModalOpen"
        :user-uuid="userStore.profile.uuid"
        :profile="peersStore.self"
        :saving="peersStore.savingProfile"
        @save="handleSaveProfile"
      />
    </template>
  </div>
</template>
