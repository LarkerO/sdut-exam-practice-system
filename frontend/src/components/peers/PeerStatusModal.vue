<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  defaultAvatarIdForKey,
  PEER_AVATARS,
  PEER_MOODS,
  type PeerAvatarId,
  type PeerMoodId,
} from '@/services/peer-assets'
import type { MyStudyRoomState } from '@/services/peers'

const props = defineProps<{
  open: boolean
  profile: MyStudyRoomState | null
  saving: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  save: [
    payload: {
      avatar: PeerAvatarId
      mood: PeerMoodId
    },
  ]
}>()

const selectedAvatar = ref<PeerAvatarId>('avatar-01')
const selectedMood = ref<PeerMoodId>('focus')

watch(
  () => [props.open, props.profile] as const,
  ([isOpen, profile]) => {
    if (!isOpen) return
    selectedAvatar.value =
      profile?.avatar || defaultAvatarIdForKey(profile?.memberId || 'peer')
    selectedMood.value = profile?.mood || 'focus'
  },
  { immediate: true },
)

function submit() {
  emit('save', {
    avatar: selectedAvatar.value,
    mood: selectedMood.value,
  })
}
</script>

<template>
  <UModal
    :open="open"
    :dismissible="!saving"
    title="自习室头像与状态"
    description="挑选插画头像与预设学习状态标签，仅在主动加入公共自习室后向同房同学展示。"
    :ui="{ content: 'max-w-lg' }"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-5">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-(--color-base--emphasized)">
              选择头像
            </span>
            <span class="text-xs text-(--color-base--subtle)">
              DiceBear Lorelei · 本地矢量插画
            </span>
          </div>
          <div class="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
            <button
              v-for="item in PEER_AVATARS"
              :key="item.id"
              type="button"
              class="flex flex-col items-center gap-1 rounded-[10px] border p-2 transition-colors cursor-pointer"
              :class="
                selectedAvatar === item.id
                  ? 'border-(--color-primary) bg-(--background-color-primary--hover) ring-1 ring-(--color-primary)'
                  : 'border-(--border-color-base) bg-(--color-surface-1) hover:border-(--border-color-base--darker)'
              "
              :aria-pressed="selectedAvatar === item.id"
              @click="selectedAvatar = item.id"
            >
              <img
                :src="item.src"
                :alt="item.label"
                class="size-11 rounded-full object-cover"
              />
              <span class="text-[11px] text-(--color-base--subtle)">
                {{ item.label }}
              </span>
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <span class="text-sm font-medium text-(--color-base--emphasized)">
            当前学习状态
          </span>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="mood in PEER_MOODS"
              :key="mood.id"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              :class="
                selectedMood === mood.id
                  ? 'border-(--color-primary) bg-(--background-color-primary--hover) text-(--color-primary)'
                  : 'border-(--border-color-base--darker) bg-(--color-surface-1) text-(--color-base--subtle) hover:text-(--color-base)'
              "
              :aria-pressed="selectedMood === mood.id"
              @click="selectedMood = mood.id"
            >
              <UIcon :name="mood.icon" class="size-3.5" />
              {{ mood.label }}
            </button>
          </div>
        </div>

        <p class="text-xs leading-relaxed text-(--color-base--subtle)">
          隐身或未加入状态下修改不会向任何同学广播，也不会暴露你的账号编号。
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          size="md"
          :disabled="saving"
          @click="emit('update:open', false)"
        >
          取消
        </UButton>
        <UButton
          color="primary"
          variant="solid"
          size="md"
          :loading="saving"
          @click="submit"
        >
          保存设置
        </UButton>
      </div>
    </template>
  </UModal>
</template>
