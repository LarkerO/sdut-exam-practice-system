<script setup lang="ts">
import { useRouter } from 'vue-router'
import PeerAvatar from './PeerAvatar.vue'
import { useCardStore } from '@/stores/card'
import { usePeersStore } from '@/stores/peers'

const router = useRouter()
const peersStore = usePeersStore()
const cardStore = useCardStore()

function openPeers() {
  cardStore.mobileShowPanel = false
  void router.push('/peers')
}
</script>

<template>
  <button
    type="button"
    class="mt-3 flex w-full items-center justify-between gap-2 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) px-3 py-2 text-left transition-colors hover:border-(--border-color-base--darker) hover:bg-(--color-surface-2) cursor-pointer"
    @click="openPeers"
  >
    <div class="flex min-w-0 items-center gap-2">
      <span class="relative flex size-2 shrink-0" aria-hidden="true">
        <span
          v-if="peersStore.onlineCount > 0"
          class="absolute inline-flex size-full animate-ping rounded-full bg-(--success-color) opacity-50"
        />
        <span
          class="relative inline-flex size-2 rounded-full"
          :class="
            peersStore.onlineCount > 0
              ? 'bg-(--success-color)'
              : 'bg-(--color-surface-4)'
          "
        />
      </span>
      <span class="truncate text-xs font-medium text-(--color-base)">
        {{
          peersStore.onlineCount > 0
            ? `${peersStore.onlineCount} 人同在自习`
            : '在线同学自习室'
        }}
      </span>
    </div>

    <div class="flex shrink-0 items-center gap-1.5">
      <div
        v-if="peersStore.previewOnlinePeers.length"
        class="flex -space-x-2"
        aria-hidden="true"
      >
        <PeerAvatar
          v-for="peer in peersStore.previewOnlinePeers"
          :key="peer.uuid"
          :avatar="peer.avatar"
          :uuid="peer.uuid"
          :alt="peer.nick"
          size="xs"
        />
      </div>
      <span
        v-if="peersStore.unreadTotal > 0"
        class="inline-flex min-w-4.5 items-center justify-center rounded-full bg-(--color-primary) px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums"
      >
        {{ peersStore.unreadTotal > 99 ? '99+' : peersStore.unreadTotal }}
      </span>
      <UIcon
        v-else
        name="i-lucide-chevron-right"
        class="size-3.5 text-(--color-base--subtle)"
      />
    </div>
  </button>
</template>
