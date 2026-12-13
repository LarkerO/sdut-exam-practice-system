<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const canvas = ref<HTMLCanvasElement | null>(null)
let observer: ResizeObserver | undefined
let frame: number | undefined
let motion: MediaQueryList | undefined
let width = 0
let height = 0
let startedAt = 0
let color = ''
function draw(time: number) {
  const context = canvas.value?.getContext('2d')
  if (!context || !width || !height) return
  context.clearRect(0, 0, width, height)
  const progress = motion?.matches ? 0.58 : ((time - startedAt) % 4200) / 4200
  const lineY = progress * height
  const trail = Math.max(120, height * 0.45)
  context.fillStyle = color
  // A fixed grid covers the entire preview. Dots above the moving line grow
  // with proximity to it, while those below it remain small and quiet.
  for (let y = 12; y < height; y += 24) {
    const distance = lineY - y
    const proximity = distance >= 0 ? Math.max(0, 1 - distance / trail) : 0
    context.globalAlpha = 0.16 + 0.54 * proximity
    const radius = 0.65 + 2.05 * proximity * proximity
    for (let x = 12; x < width; x += 24) {
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
    }
  }
  context.globalAlpha = 1
  context.shadowColor = color
  context.shadowBlur = 16
  context.fillRect(0, lineY, width, 2)
  context.shadowBlur = 0
}
function animate(time: number) {
  draw(time)
  if (!motion?.matches) frame = requestAnimationFrame(animate)
}
function restart() {
  if (frame !== undefined) cancelAnimationFrame(frame)
  startedAt = performance.now()
  frame = requestAnimationFrame(animate)
}
onMounted(() => {
  const element = canvas.value
  if (!element) return
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  color = getComputedStyle(element).getPropertyValue('--color-primary').trim()
  observer = new ResizeObserver(() => {
    width = element.clientWidth
    height = element.clientHeight
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    element.width = Math.round(width * ratio)
    element.height = Math.round(height * ratio)
    element.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0)
    draw(performance.now())
  })
  observer.observe(element)
  motion.addEventListener('change', restart)
  restart()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (frame !== undefined) cancelAnimationFrame(frame)
  motion?.removeEventListener('change', restart)
})
</script>

<template>
  <canvas
    ref="canvas"
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  />
</template>
