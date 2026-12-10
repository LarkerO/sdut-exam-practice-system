<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
const props = withDefaults(
  defineProps<{ value: number; decimals?: number; suffix?: string }>(),
  { decimals: 0, suffix: '' },
)
const display = ref(0)
let frame = 0
let mounted = false
function animate() {
  cancelAnimationFrame(frame)
  const target = Number.isFinite(props.value) ? props.value : 0
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    display.value = target
    return
  }
  const from = display.value
  const start = performance.now()
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / 650)
    display.value = from + (target - from) * (1 - Math.pow(1 - progress, 3))
    if (progress < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}
watch(
  () => props.value,
  () => {
    if (mounted) animate()
  },
)
onMounted(() => {
  mounted = true
  animate()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>
<template>
  <span
    class="inline-block tabular-nums"
    :aria-label="`${value.toFixed(decimals)}${suffix}`"
    ><span aria-hidden="true"
      >{{ display.toFixed(decimals) }}{{ suffix }}</span
    ></span
  >
</template>
