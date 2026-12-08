<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  annotationVersion,
  readAnnotations,
  saveAnnotation,
  type RecitationAnnotation,
} from '@/services/annotations'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'
const props = defineProps<{ entry: string; text: string }>()
const user = useUserStore()
const notify = useNotifyStore()
const root = ref<HTMLElement>()
const toolbar = ref<{
  start: number
  end: number
  x: number
  y: number
} | null>(null)
const revealed = ref(new Set<string>())
const annotations = computed(() => {
  void user.profile.uuid
  void annotationVersion.value
  return readAnnotations().filter(
    (item) =>
      item.entry === props.entry &&
      !item.deleted &&
      props.text.slice(item.start, item.end) === item.text,
  )
})
const segments = computed(() => {
  const points = [
    ...new Set([
      0,
      props.text.length,
      ...annotations.value.flatMap((item) => [item.start, item.end]),
    ]),
  ].sort((a, b) => a - b)
  return points.slice(0, -1).map((start, index) => {
    const end = points[index + 1]
    const covering = annotations.value
      .filter((item) => item.start <= start && item.end >= end)
      .sort((a, b) => b.updated_at - a.updated_at)
    const annotation =
      covering.find((item) => item.kind === 'cloze') || covering[0]
    return { start, text: props.text.slice(start, end), annotation }
  })
})
function select() {
  const selection = window.getSelection()
  if (!selection?.rangeCount || selection.isCollapsed || !root.value) {
    toolbar.value = null
    return
  }
  const range = selection.getRangeAt(0).cloneRange()
  if (!range.intersectsNode(root.value)) {
    toolbar.value = null
    return
  }
  const bounds = document.createRange()
  bounds.selectNodeContents(root.value)
  if (range.compareBoundaryPoints(Range.START_TO_START, bounds) < 0)
    range.setStart(bounds.startContainer, bounds.startOffset)
  if (range.compareBoundaryPoints(Range.END_TO_END, bounds) > 0)
    range.setEnd(bounds.endContainer, bounds.endOffset)
  if (range.collapsed) {
    toolbar.value = null
    return
  }
  const prefix = range.cloneRange()
  prefix.selectNodeContents(root.value)
  prefix.setEnd(range.startContainer, range.startOffset)
  const start = prefix.toString().length
  const end = start + range.toString().length
  const rect = range.getBoundingClientRect()
  toolbar.value = {
    start,
    end,
    x: Math.max(8, Math.min(rect.left, window.innerWidth - 330)),
    y: Math.max(8, rect.top - 48),
  }
}
function mark(kind: RecitationAnnotation['kind']) {
  if (!toolbar.value) return
  const { start, end } = toolbar.value
  saveAnnotation({
    id: crypto.randomUUID(),
    entry: props.entry,
    start,
    end,
    text: props.text.slice(start, end),
    kind,
    deleted: false,
    updated_at: Date.now(),
  })
  user.scheduleSync()
  toolbar.value = null
  window.getSelection()?.removeAllRanges()
}
function remove() {
  if (!toolbar.value) return
  for (const item of annotations.value.filter(
    (item) =>
      item.start < toolbar.value!.end && item.end > toolbar.value!.start,
  ))
    saveAnnotation({
      ...item,
      deleted: true,
      updated_at: Math.max(Date.now(), item.updated_at + 1),
    })
  user.scheduleSync()
  toolbar.value = null
  window.getSelection()?.removeAllRanges()
}
async function copy() {
  if (!toolbar.value) return
  try {
    await navigator.clipboard.writeText(
      props.text.slice(toolbar.value.start, toolbar.value.end),
    )
    toolbar.value = null
  } catch {
    notify.addMessage('failed', '复制失败，请使用系统复制菜单')
  }
}
function toggle(id: string) {
  if (window.getSelection()?.toString()) return
  if (revealed.value.has(id)) revealed.value.delete(id)
  else revealed.value.add(id)
}
watch(
  () => props.entry,
  () => {
    toolbar.value = null
    revealed.value.clear()
  },
)
onMounted(() => document.addEventListener('selectionchange', select))
onBeforeUnmount(() => document.removeEventListener('selectionchange', select))
</script>
<template>
  <p
    ref="root"
    class="annotated-text whitespace-pre-wrap break-words leading-8"
  >
    <span
      v-for="segment in segments"
      :key="segment.start"
      :class="
        segment.annotation
          ? [
              'mark-' + segment.annotation.kind,
              { revealed: revealed.has(segment.annotation.id) },
            ]
          : ''
      "
      :role="segment.annotation?.kind === 'cloze' ? 'button' : undefined"
      :tabindex="segment.annotation?.kind === 'cloze' ? 0 : undefined"
      :aria-label="
        segment.annotation?.kind === 'cloze'
          ? revealed.has(segment.annotation.id)
            ? '点击重新遮住文字'
            : '点击显示挖空文字'
          : undefined
      "
      :aria-pressed="
        segment.annotation?.kind === 'cloze'
          ? revealed.has(segment.annotation.id)
          : undefined
      "
      @click="
        segment.annotation?.kind === 'cloze' && toggle(segment.annotation.id)
      "
      @keydown.enter.prevent="
        segment.annotation?.kind === 'cloze' && toggle(segment.annotation.id)
      "
      @keydown.space.prevent="
        segment.annotation?.kind === 'cloze' && toggle(segment.annotation.id)
      "
      >{{ segment.text }}</span
    >
  </p>
  <Teleport to="body">
    <div
      v-if="toolbar"
      class="fixed z-[100000] flex max-w-[calc(100vw-16px)] flex-wrap gap-1 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-1 shadow-sm"
      :style="{ left: toolbar.x + 'px', top: toolbar.y + 'px' }"
      role="toolbar"
      aria-label="背诵文字标记"
      @pointerdown.prevent
    >
      <UButton size="xs" color="neutral" variant="ghost" @click="copy"
        >复制</UButton
      >
      <UButton size="xs" color="error" variant="soft" @click="mark('red')"
        >红荧光</UButton
      >
      <UButton size="xs" color="info" variant="soft" @click="mark('blue')"
        >蓝荧光</UButton
      >
      <UButton size="xs" color="warning" variant="soft" @click="mark('yellow')"
        >黄荧光</UButton
      >
      <UButton size="xs" color="neutral" variant="soft" @click="mark('cloze')"
        >挖空</UButton
      >
      <UButton size="xs" color="neutral" variant="ghost" @click="remove"
        >清除标记</UButton
      >
    </div>
  </Teleport>
</template>
<style scoped>
.annotated-text {
  font-size: var(--study-font-size, 16px);
}
.mark-red {
  background: color-mix(in srgb, var(--ui-error) 25%, transparent);
}
.mark-blue {
  background: color-mix(in srgb, var(--ui-info) 25%, transparent);
}
.mark-yellow {
  background: color-mix(in srgb, var(--ui-warning) 30%, transparent);
}
.mark-cloze {
  border-radius: 6px;
  background: var(--color-surface-3);
  color: transparent;
  cursor: pointer;
  box-decoration-break: clone;
}
.mark-cloze.revealed {
  color: var(--color-base);
}
.mark-cloze:focus-visible {
  outline: 2px solid var(--color-primary);
}
</style>
