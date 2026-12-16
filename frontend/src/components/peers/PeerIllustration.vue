<script setup lang="ts">
import { computed } from 'vue'
import { PEER_ILLUSTRATIONS } from '@/services/peer-assets'

const props = withDefaults(
  defineProps<{
    name: keyof typeof PEER_ILLUSTRATIONS
    imgClass?: string
    softBottom?: boolean
    glow?: boolean
  }>(),
  {
    imgClass: '',
    softBottom: true,
    glow: false,
  },
)

const art = computed(() => PEER_ILLUSTRATIONS[props.name])
</script>

<template>
  <div class="relative inline-flex items-end justify-center select-none">
    <div
      v-if="glow"
      class="pointer-events-none absolute inset-x-0 bottom-2 top-6 -z-0 rounded-full bg-[radial-gradient(ellipse_at_50%_48%,hsla(200,55%,48%,0.14)_0%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_50%_48%,hsla(42,88%,58%,0.16)_0%,transparent_72%)]"
      aria-hidden="true"
    />
    <img
      :src="art.light"
      :alt="art.alt"
      class="relative z-10 block h-auto w-auto object-contain drop-shadow-[0_12px_22px_rgba(24,48,68,0.12)] dark:hidden"
      :class="[
        imgClass,
        softBottom
          ? '[mask-image:linear-gradient(to_bottom,black_89%,transparent_100%)]'
          : '',
      ]"
      loading="lazy"
      decoding="async"
    />
    <img
      :src="art.dark"
      :alt="art.alt"
      class="relative z-10 hidden h-auto w-auto object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.48)] dark:block"
      :class="[
        imgClass,
        softBottom
          ? '[mask-image:linear-gradient(to_bottom,black_89%,transparent_100%)]'
          : '',
      ]"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>
