<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  defaultAvatarIdForUuid,
  PEER_AVATARS,
  PEER_STATUS_PRESETS,
  type PeerAvatarId,
} from '@/services/peer-assets'
import type { MyPeerProfile } from '@/services/peers'

const props = defineProps<{
  open: boolean
  userUuid: string
  profile: MyPeerProfile | null
  saving: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  save: [
    payload: {
      avatar: PeerAvatarId
      statusText: string
      visible: boolean
    },
  ]
}>()

const selectedAvatar = ref<PeerAvatarId>('avatar-01')
const statusText = ref('')
const visible = ref(true)

watch(
  () => [props.open, props.profile, props.userUuid] as const,
  ([isOpen, profile, uuid]) => {
    if (!isOpen) return
    selectedAvatar.value =
      profile?.avatar || defaultAvatarIdForUuid(uuid || 'peer')
    statusText.value = profile?.statusText || ''
    visible.value = profile ? profile.visible : true
  },
  { immediate: true },
)

function submit() {
  emit('save', {
    avatar: selectedAvatar.value,
    statusText: statusText.value.trim(),
    visible: visible.value,
  })
}
</script>

<template>
  <UModal
    :open="open"
    :dismissible="!saving"
    title="我的自习室状态"
    description="挑选插画头像并写一句复习状态，方便同时在线的同学认识你。"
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

        <UFormField
          label="学习签名"
          description="最多 40 字，展示在在线同学列表与聊天顶部。"
        >
          <UInput
            v-model="statusText"
            maxlength="40"
            size="md"
            placeholder="例如：冲刺期末高数，欢迎讨论错题"
            class="w-full"
          />
          <div class="mt-2 flex flex-wrap gap-1.5">
            <button
              v-for="preset in PEER_STATUS_PRESETS"
              :key="preset"
              type="button"
              class="rounded-full border border-(--border-color-base--darker) bg-(--color-surface-1) px-2.5 py-0.5 text-xs text-(--color-base--subtle) transition-colors hover:border-(--color-primary) hover:text-(--color-primary) cursor-pointer"
              @click="statusText = preset"
            >
              {{ preset }}
            </button>
          </div>
        </UFormField>

        <div
          class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) p-3.5"
        >
          <USwitch
            v-model="visible"
            size="md"
            label="在“在线同学”列表中显示我"
            description="关闭后进入隐身模式，其他同学不会看到你的在线状态，你仍可正常收发私信。"
          />
        </div>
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
          保存状态
        </UButton>
      </div>
    </template>
  </UModal>
</template>
