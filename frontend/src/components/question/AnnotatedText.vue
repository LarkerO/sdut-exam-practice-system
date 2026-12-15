<script setup lang="ts">
import { createEventId } from '@/utils/uuid'
import {
  computed,
  defineComponent,
  h,
  ref,
  watch,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from 'vue'
import type { VNode, VNodeChild } from 'vue'
import {
  annotationVersion,
  readAnnotations,
  saveAnnotation,
  type RecitationAnnotation,
} from '@/services/annotations'
import {
  parseRecitationDocument,
  type BlockNode,
  type InlineNode,
} from '@/utils/recitation-markdown'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'
const props = withDefaults(
  defineProps<{ entry: string; text: string; markdown?: boolean }>(),
  { markdown: false },
)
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
const parsed = computed(() =>
  parseRecitationDocument(props.text, props.markdown),
)
const plainText = computed(() => parsed.value.plainText)
const segmentBoundaries = ref([0, plainText.value.length])
const creatingIds = new Set<string>()
let boundaryEntry = props.entry
let boundaryText = plainText.value
const annotations = computed(() => {
  void user.profile.uuid
  void annotationVersion.value
  const currentText = plainText.value
  return readAnnotations().filter(
    (item) =>
      item.entry === props.entry &&
      !item.deleted &&
      currentText.slice(item.start, item.end) === item.text,
  )
})
// Retain split points until the entry changes, so clearing a mark updates the
// same spans and lets their existing background/color transition out.
watch(
  [annotations, plainText],
  ([items, currentText]) => {
    if (boundaryEntry !== props.entry || boundaryText !== currentText) {
      segmentBoundaries.value = [0, currentText.length]
      boundaryEntry = props.entry
      boundaryText = currentText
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
const allSplitPoints = computed(() =>
  [
    ...new Set([
      0,
      plainText.value.length,
      ...segmentBoundaries.value,
      ...annotations.value.flatMap((item) => [item.start, item.end]),
    ]),
  ].sort((a, b) => a - b),
)
function renderTextRun(runStart: number, runEnd: number): VNodeChild[] {
  if (runEnd <= runStart) return []
  const points = [
    runStart,
    ...allSplitPoints.value.filter((p) => p > runStart && p < runEnd),
    runEnd,
  ]
  const currentText = plainText.value
  const currentAnnotations = annotations.value
  return points.slice(0, -1).map((start, index) => {
    const end = points[index + 1]
    const covering = currentAnnotations
      .filter((item) => item.start <= start && item.end >= end)
      .sort((a, b) => b.updated_at - a.updated_at)
    const annotation =
      covering.find((item) => item.kind === 'cloze') || covering[0]
    const isCloze = annotation?.kind === 'cloze'
    const isRevealed = annotation ? revealed.value.has(annotation.id) : false
    return h(
      'span',
      {
        key: start,
        class: annotation
          ? [
              'annotation-segment',
              'mark-' + annotation.kind,
              { revealed: isRevealed },
            ]
          : 'annotation-segment',
        'data-annotation-id': annotation?.id,
        'data-start': start,
        'data-end': end,
        role: isCloze ? 'button' : undefined,
        tabindex: isCloze ? 0 : undefined,
        'aria-label': isCloze
          ? isRevealed
            ? '点击重新遮住文字'
            : '点击显示挖空文字'
          : undefined,
        'aria-pressed': isCloze ? isRevealed : undefined,
        onVnodeMounted: animateSegment,
        onClick: isCloze ? () => toggle(annotation.id) : undefined,
        onKeydown: isCloze
          ? (event: KeyboardEvent) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                toggle(annotation.id)
              }
            }
          : undefined,
      },
      currentText.slice(start, end),
    )
  })
}
function renderInlineNodes(nodes: InlineNode[]): VNodeChild[] {
  return nodes.flatMap((node, idx): VNodeChild[] => {
    if (node.type === 'text') return renderTextRun(node.start, node.end)
    if (node.type === 'strong')
      return [h('strong', { key: `s-${idx}` }, renderInlineNodes(node.children))]
    if (node.type === 'em')
      return [h('em', { key: `e-${idx}` }, renderInlineNodes(node.children))]
    if (node.type === 'code')
      return [
        h(
          'code',
          { key: `c-${idx}`, class: 'md-inline-code' },
          renderTextRun(node.start, node.end),
        ),
      ]
    return [h('br', { key: `br-${idx}` })]
  })
}
function renderBlock(block: BlockNode, idx: number): VNode {
  if (block.type === 'plain') {
    return h(
      'p',
      { key: `plain-${idx}`, class: 'whitespace-pre-wrap break-words leading-8' },
      renderTextRun(block.start, block.end),
    )
  }
  if (block.type === 'heading') {
    const tag = `h${Math.min(block.level + 2, 6)}`
    return h(
      tag,
      { key: `h-${idx}`, class: `md-heading md-h${block.level}` },
      renderInlineNodes(block.children),
    )
  }
  if (block.type === 'paragraph') {
    return h(
      'p',
      { key: `p-${idx}`, class: 'md-paragraph' },
      renderInlineNodes(block.children),
    )
  }
  if (block.type === 'blockquote') {
    return h(
      'blockquote',
      { key: `bq-${idx}`, class: 'md-blockquote' },
      renderInlineNodes(block.children),
    )
  }
  if (block.type === 'list') {
    return h(
      block.ordered ? 'ol' : 'ul',
      {
        key: `l-${idx}`,
        class: block.ordered ? 'md-list md-ol' : 'md-list md-ul',
      },
      block.items.map((item, itemIdx) =>
        h('li', { key: `li-${itemIdx}`, class: 'md-li' }, renderInlineNodes(item)),
      ),
    )
  }
  if (block.type === 'table') {
    return h('div', { key: `tw-${idx}`, class: 'md-table-wrap' }, [
      h('table', { class: 'md-table' }, [
        h('thead', [
          h(
            'tr',
            block.headers.map((cell, cellIdx) =>
              h('th', { key: `th-${cellIdx}` }, renderInlineNodes(cell)),
            ),
          ),
        ]),
        h(
          'tbody',
          block.rows.map((row, rowIdx) =>
            h(
              'tr',
              { key: `tr-${rowIdx}` },
              row.map((cell, cellIdx) =>
                h('td', { key: `td-${cellIdx}` }, renderInlineNodes(cell)),
              ),
            ),
          ),
        ),
      ]),
    ])
  }
  return h('hr', { key: `hr-${idx}`, class: 'md-hr' })
}
const DocumentBody = defineComponent({
  name: 'AnnotatedDocumentBody',
  setup() {
    return () => parsed.value.blocks.map((block, idx) => renderBlock(block, idx))
  },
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
    text: plainText.value.slice(start, end),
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
      plainText.value.slice(toolbar.value.start, toolbar.value.end),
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
  <div
    ref="root"
    :key="entry"
    class="annotated-text break-words leading-8"
    :class="{ 'annotated-markdown': markdown }"
    @contextmenu="contextMenu"
    @pointerdown="$event.button === 0 && closeToolbar()"
  >
    <DocumentBody />
  </div>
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
.annotated-text :deep(.annotation-segment) {
  background-color: transparent;
  color: inherit;
  transition:
    background-color 140ms ease-out,
    color 140ms ease-out;
}
.annotated-markdown :deep(.md-heading) {
  margin-top: 1.15em;
  margin-bottom: 0.45em;
  font-weight: 600;
  line-height: 1.5;
  color: var(--color-base);
}
.annotated-markdown :deep(.md-heading:first-child) {
  margin-top: 0;
}
.annotated-markdown :deep(.md-h1),
.annotated-markdown :deep(.md-h2) {
  font-size: 1.12em;
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--border-color-base);
}
.annotated-markdown :deep(.md-h3),
.annotated-markdown :deep(.md-h4) {
  font-size: 1.03em;
}
.annotated-markdown :deep(.md-paragraph) {
  margin: 0.55em 0;
}
.annotated-markdown :deep(.md-paragraph:first-child) {
  margin-top: 0;
}
.annotated-markdown :deep(.md-paragraph:last-child) {
  margin-bottom: 0;
}
.annotated-markdown :deep(.md-blockquote) {
  margin: 0.7em 0;
  padding: 0.45em 0.9em;
  border-left: 3px solid var(--color-primary);
  background: var(--color-surface-1);
  border-radius: 0 6px 6px 0;
  color: var(--color-base--subtle);
}
.annotated-markdown :deep(.md-list) {
  margin: 0.55em 0;
  padding-left: 1.5em;
}
.annotated-markdown :deep(.md-ul) {
  list-style-type: disc;
}
.annotated-markdown :deep(.md-ol) {
  list-style-type: decimal;
}
.annotated-markdown :deep(.md-li) {
  margin: 0.25em 0;
}
.annotated-markdown :deep(strong) {
  font-weight: 600;
  color: var(--color-base);
}
.annotated-markdown :deep(.md-inline-code) {
  padding: 0.1em 0.35em;
  border-radius: 4px;
  background: var(--color-surface-2);
  font-size: 0.9em;
}
.annotated-markdown :deep(.md-hr) {
  margin: 1em 0;
  border: 0;
  border-top: 1px solid var(--border-color-base);
}
.annotated-markdown :deep(.md-table-wrap) {
  margin: 0.75em 0;
  overflow-x: auto;
  border: 1px solid var(--border-color-base);
  border-radius: 8px;
}
.annotated-markdown :deep(.md-table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92em;
  line-height: 1.65;
}
.annotated-markdown :deep(.md-table th),
.annotated-markdown :deep(.md-table td) {
  padding: 0.55em 0.75em;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid var(--border-color-base);
}
.annotated-markdown :deep(.md-table th) {
  font-weight: 600;
  background: var(--color-surface-1);
  white-space: nowrap;
}
.annotated-markdown :deep(.md-table tbody tr:last-child td) {
  border-bottom: 0;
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
  .annotated-text :deep(.annotation-segment) {
    transition: none;
  }
}
.annotated-text :deep(.mark-red) {
  background: color-mix(in srgb, var(--ui-error) 25%, transparent);
}
.annotated-text :deep(.mark-blue) {
  background: color-mix(in srgb, var(--color-primary) 25%, transparent);
}
.annotated-text :deep(.mark-yellow) {
  background: color-mix(in srgb, var(--ui-warning) 30%, transparent);
}
.annotated-text :deep(.mark-cloze) {
  border-radius: 6px;
  background: var(--color-surface-3);
  color: transparent;
  cursor: pointer;
  box-decoration-break: clone;
}
.annotated-text :deep(.mark-cloze.revealed) {
  background-color: transparent;
  color: var(--color-base);
}
.annotated-text :deep(.mark-cloze:focus-visible) {
  outline: 2px solid var(--color-primary);
}
</style>
