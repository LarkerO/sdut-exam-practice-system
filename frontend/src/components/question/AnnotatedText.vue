<script setup lang="ts">
import { createEventId } from '@/utils/uuid'
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import type { VNode } from 'vue'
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
const toolbarElement = ref<HTMLElement>()
const toolbar = ref<{
  start: number
  end: number
  x: number
  y: number
  source: 'selection' | 'annotation'
  annotationId?: string
} | null>(null)
const revealed = ref(new Set<string>())
const segmentBoundaries = ref([0, props.text.length])
const creatingIds = new Set<string>()
let boundaryEntry = props.entry
let boundaryText = props.text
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
// Retain split points until the entry changes, so clearing a mark updates the
// same spans and lets their existing background/color transition out.
watch(
  annotations,
  (items) => {
    if (boundaryEntry !== props.entry || boundaryText !== props.text) {
      segmentBoundaries.value = [0, props.text.length]
      boundaryEntry = props.entry
      boundaryText = props.text
    }
    segmentBoundaries.value = [
      ...new Set([
        ...segmentBoundaries.value,
        ...items.flatMap((item) => [item.start, item.end]),
      ]),
    ].sort((a, b) => a - b)
  },
  { immediate: true },
)
const segments = computed(() => {
  const points = [
    ...new Set([
      0,
      props.text.length,
      ...segmentBoundaries.value,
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
async function select() {
  if (toolbar.value?.source === 'annotation') return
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
  await showToolbar(start, end, rect, 'selection')
}
async function showToolbar(
  start: number,
  end: number,
  rect: { left: number; top: number; bottom: number },
  source: 'selection' | 'annotation',
  annotationId?: string,
) {
  toolbar.value = {
    start,
    end,
    x: Math.max(8, Math.min(rect.left, window.innerWidth - 330)),
    y: Math.max(8, rect.top - 48),
    source,
    annotationId,
  }
  const currentToolbar = toolbar.value
  await nextTick()
  if (toolbar.value !== currentToolbar || !toolbarElement.value) return
  const { offsetWidth: width, offsetHeight: height } = toolbarElement.value
  currentToolbar.x = Math.max(
    8,
    Math.min(rect.left, window.innerWidth - width - 8),
  )
  currentToolbar.y = Math.max(
    8,
    Math.min(
      rect.top >= height + 8 ? rect.top - height - 8 : rect.bottom + 8,
      window.innerHeight - height - 8,
    ),
  )
}
function contextMenu(event: MouseEvent) {
  const marker =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>('[data-annotation-id]')
      : null
  const annotation = annotations.value.find(
    (item) => item.id === marker?.dataset.annotationId,
  )
  if (!annotation || !marker) return
  event.preventDefault()
  const rect = marker.getBoundingClientRect()
  const left = event.clientX || rect.left
  const top = event.clientY || rect.top
  void showToolbar(
    annotation.start,
    annotation.end,
    { left, top, bottom: top + 8 },
    'annotation',
    annotation.id,
  )
}
function animateSegment(vnode: VNode) {
  const element = vnode.el
  if (
    !(element instanceof HTMLElement) ||
    !creatingIds.has(element.dataset.annotationId || '') ||
    !element.animate ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const style = getComputedStyle(element)
  element.animate(
    [
      {
        backgroundColor: 'transparent',
        color: root.value ? getComputedStyle(root.value).color : style.color,
      },
      { backgroundColor: style.backgroundColor, color: style.color },
    ],
    { duration: 140, easing: 'ease-out' },
  )
}
function mark(kind: RecitationAnnotation['kind']) {
  if (!toolbar.value) return
  const { start, end } = toolbar.value
  const existing =
    toolbar.value.source === 'annotation'
      ? annotations.value.find(
          (item) => item.id === toolbar.value?.annotationId,
        )
      : undefined
  if (toolbar.value.source === 'annotation' && !existing) {
    toolbar.value = null
    return
  }
  const id = existing?.id || createEventId()
  creatingIds.add(id)
  revealed.value.delete(id)
  saveAnnotation({
    id,
    entry: props.entry,
    start,
    end,
    text: props.text.slice(start, end),
    kind,
    deleted: false,
    updated_at: Math.max(Date.now(), (existing?.updated_at || 0) + 1),
  })
  void nextTick(() => creatingIds.delete(id))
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
watch(
  () => user.profile.uuid,
  () => {
    toolbar.value = null
    revealed.value.clear()
  },
)
function outsidePointer(event: PointerEvent) {
  const target = event.target
  if (
    target instanceof Node &&
    !root.value?.contains(target) &&
    !toolbarElement.value?.contains(target)
  )
    toolbar.value = null
}
function closeToolbar() {
  toolbar.value = null
}
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeToolbar()
}
onMounted(() => {
  document.addEventListener('selectionchange', select)
  document.addEventListener('pointerdown', outsidePointer)
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', closeToolbar, true)
  window.addEventListener('resize', closeToolbar)
})
onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', select)
  document.removeEventListener('pointerdown', outsidePointer)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', closeToolbar, true)
  window.removeEventListener('resize', closeToolbar)
})
</script>
<template>
  <p
    ref="root"
    :key="entry"
    class="annotated-text whitespace-pre-wrap break-words leading-8"
    @contextmenu="contextMenu"
    @pointerdown="$event.button === 0 && closeToolbar()"
  >
    <span
      v-for="segment in segments"
      :key="segment.start"
      class="annotation-segment"
      :data-annotation-id="segment.annotation?.id"
      :data-start="segment.start"
      :data-end="segment.start + segment.text.length"
      @vue:mounted="animateSegment"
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
    <Transition name="annotation-toolbar">
      <div
        v-if="toolbar"
        ref="toolbarElement"
        class="fixed z-[100000] flex max-w-[calc(100vw-16px)] flex-wrap gap-1 rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-1 shadow-sm"
        :style="{ left: toolbar.x + 'px', top: toolbar.y + 'px' }"
        role="toolbar"
        aria-label="背诵文字标记"
        @pointerdown.prevent
      >
        <UButton
          icon="i-lucide-copy"
          size="xs"
          color="neutral"
          variant="ghost"
          @click="copy"
          >复制</UButton
        >
        <UButton
          icon="i-lucide-highlighter"
          size="xs"
          color="error"
          variant="soft"
          @click="mark('red')"
          >红荧光</UButton
        >
        <UButton
          icon="i-lucide-highlighter"
          size="xs"
          color="primary"
          variant="soft"
          @click="mark('blue')"
          >蓝荧光</UButton
        >
        <UButton
          icon="i-lucide-highlighter"
          size="xs"
          color="warning"
          variant="soft"
          @click="mark('yellow')"
          >黄荧光</UButton
        >
        <UButton
          icon="i-lucide-square-dashed"
          size="xs"
          color="neutral"
          variant="soft"
          @click="mark('cloze')"
          >挖空</UButton
        >
        <UButton
          icon="i-lucide-eraser"
          size="xs"
          color="neutral"
          variant="ghost"
          @click="remove"
          >清除标记</UButton
        >
      </div>
    </Transition>
  </Teleport>
</template>
<style scoped>
.annotated-text {
  font-size: var(--study-font-size, 16px);
}
.annotation-segment {
  background-color: transparent;
  color: inherit;
  transition:
    background-color 140ms ease-out,
    color 140ms ease-out;
}
.annotation-toolbar-enter-active,
.annotation-toolbar-leave-active {
  transition:
    opacity 150ms ease,
    transform 150ms ease;
}
.annotation-toolbar-enter-from,
.annotation-toolbar-leave-to {
  opacity: 0;
  transform: translateY(5px) scale(0.98);
}
.annotation-toolbar-leave-active {
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .annotation-toolbar-enter-active,
  .annotation-toolbar-leave-active,
  .annotation-segment {
    transition: none;
  }
}
.mark-red {
  background: color-mix(in srgb, var(--ui-error) 25%, transparent);
}
.mark-blue {
  background: color-mix(in srgb, var(--color-primary) 25%, transparent);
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
  background-color: transparent;
  color: var(--color-base);
}
.mark-cloze:focus-visible {
  outline: 2px solid var(--color-primary);
}
</style>
