<script setup lang="ts">
import { computed, ref } from 'vue'
import type { StudyRoomSummary } from '@/services/peers'

const props = defineProps<{
  rooms: StudyRoomSummary[]
  activeRoomId: string
  loading: boolean
  joining: boolean
}>()

const emit = defineEmits<{
  select: [roomId: string]
  create: []
  refresh: []
}>()

const keyword = ref('')

const filteredRooms = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return props.rooms
  return props.rooms.filter(
    (room) =>
      room.name.toLowerCase().includes(q) ||
      room.subjectLabel.toLowerCase().includes(q) ||
      room.creatorName.toLowerCase().includes(q),
  )
})
</script>

<template>
  <aside class="flex h-full min-h-0 flex-col">
    <div class="mb-2.5 flex items-center justify-between gap-2">
      <span class="text-xs font-medium text-(--color-base--subtle)">
        公共自习室（{{ rooms.length }}）
      </span>
      <UButton
        color="primary"
        variant="soft"
        size="xs"
        icon="i-lucide-plus"
        @click="emit('create')"
      >
        新建自习室
      </UButton>
    </div>

    <div class="mb-3 flex items-center gap-1.5">
      <UInput
        v-model="keyword"
        icon="i-lucide-search"
        size="sm"
        placeholder="搜索自习室或科目…"
        class="min-w-0 flex-1"
      />
      <UButton
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-refresh-cw"
        :loading="loading"
        aria-label="刷新房间列表"
        @click="emit('refresh')"
      />
    </div>

    <div class="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
      <button
        v-for="room in filteredRooms"
        :key="room.id"
        type="button"
        :disabled="joining"
        class="group flex w-full flex-col gap-1 rounded-[10px] border p-3 text-left transition-colors cursor-pointer"
        :class="
          room.id === activeRoomId
            ? 'border-(--color-primary) bg-(--background-color-primary--hover)'
            : 'border-(--border-color-base) bg-(--color-surface-1) hover:border-(--border-color-base--darker) hover:bg-(--color-surface-2)'
        "
        @click="emit('select', room.id)"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex min-w-0 items-center gap-1.5">
            <UIcon
              :name="room.isDefault ? 'i-lucide-library' : 'i-lucide-door-open'"
              class="size-3.5 shrink-0"
              :class="
                room.id === activeRoomId
                  ? 'text-(--color-primary)'
                  : 'text-(--color-base--subtle)'
              "
            />
            <span
              class="truncate text-sm font-medium text-(--color-base--emphasized)"
            >
              {{ room.name }}
            </span>
            <span
              v-if="room.isDefault"
              class="shrink-0 rounded bg-(--color-surface-2) px-1.5 py-0.5 text-[10px] text-(--color-base--subtle)"
            >
              默认
            </span>
          </div>
          <span
            class="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--color-surface-2) px-2 py-0.5 text-[11px] font-medium text-(--color-base) tabular-nums"
          >
            <span
              class="size-1.5 rounded-full"
              :class="
                room.memberCount > 0
                  ? 'bg-(--success-color)'
                  : 'bg-(--color-surface-4)'
              "
            />
            {{ room.memberCount }} 人
          </span>
        </div>

        <div
          class="flex items-center justify-between gap-2 text-[11px] text-(--color-base--subtle)"
        >
          <span class="truncate">
            {{ room.subjectLabel || '全科目自习' }}
          </span>
          <span v-if="!room.isDefault" class="shrink-0 opacity-80">
            {{ room.isOwner ? '我创建' : room.creatorName }}
          </span>
        </div>
      </button>

      <div
        v-if="!filteredRooms.length"
        class="rounded-[10px] border border-dashed border-(--border-color-base--darker) px-4 py-8 text-center text-xs text-(--color-base--subtle)"
      >
        没有找到匹配的自习室，可以点击上方「新建自习室」创建一个。
      </div>
    </div>
  </aside>
</template>
