<script setup lang="ts">
import { computed } from 'vue'
import { getPeerAvatarSrc } from '@/services/peer-assets'

const props = withDefaults(
  defineProps<{
    avatar?: string | null
    uuid?: string
    alt?: string
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    showStatus?: boolean
    online?: boolean
  }>(),
  {
    avatar: '',
    uuid: '',
    alt: '同学头像',
    size: 'md',
    showStatus: false,
    online: false,
  },
)

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'size-6'
    case 'sm':
      return 'size-8'
    case 'lg':
      return 'size-12'
    case 'xl':
      return 'size-16'
    default:
      return 'size-10'
  }
})

const dotSizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'size-2'
    case 'sm':
      return 'size-2.5'
    case 'lg':
    case 'xl':
      return 'size-3.5'
    default:
      return 'size-2.5'
  }
})

const src = computed(() => getPeerAvatarSrc(props.avatar, props.uuid))
</script>

<template>
  <span class="relative inline-flex shrink-0 select-none" :class="sizeClass">
    <img
      :src="src"
      :alt="alt"
      class="size-full rounded-full border border-(--border-color-base--darker) object-cover"
      loading="lazy"
      decoding="async"
    />
    <span
      v-if="showStatus"
      class="absolute right-0 bottom-0 rounded-full ring-2 ring-(--color-surface-0)"
      :class="[
        dotSizeClass,
        online ? 'bg-(--success-color)' : 'bg-(--color-surface-4)',
      ]"
      :aria-label="online ? '在线' : '离线'"
    />
  </span>
</template>
