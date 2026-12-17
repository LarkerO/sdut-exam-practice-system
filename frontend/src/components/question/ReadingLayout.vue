<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import QuestionContent from './QuestionContent.vue'

const props = defineProps<{ content: string; pid: string; inline?: boolean }>()
const translated = ref(false)
const hiddenPanel = ref<'article' | 'question' | null>(null)
const split = ref<HTMLElement>()
const vertical = ref(false)
const ratio = ref(52)
const dragging = ref(false)
const english = computed(() => props.pid.startsWith('sdut:english_i_V2609:'))
const passage = computed(() => {
  if (!english.value || props.inline) return null
  const match = props.content.match(
    /^<div class="bank-markdown"><article data-passage="([^"]+)">([\s\S]*?)<\/article>/,
  )
  if (!match) return null
  return {
    id: match[1],
    article: '<div class="bank-markdown">' + match[2] + '</div>',
    stem: '<div class="bank-markdown">' + props.content.slice(match[0].length),
  }
})
let observer: ResizeObserver | undefined
watch(split, (el) => {
  observer?.disconnect()
  if (!el) return
  observer = new ResizeObserver(([entry]) => {
    vertical.value = entry.contentRect.width < 680
  })
  observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())
watch(
  () => passage.value?.id,
  () => {
    hiddenPanel.value = null
  },
)
function toggle(panel: 'article' | 'question') {
  hiddenPanel.value = hiddenPanel.value === panel ? null : panel
}
function resize(value: number) {
  ratio.value = Math.max(22, Math.min(78, Math.round(value)))
}
function start(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  const handle = event.currentTarget as HTMLElement
  handle.setPointerCapture(event.pointerId)
  dragging.value = true
}
function move(event: PointerEvent) {
  if (!dragging.value || !event.isPrimary || !split.value) return
  const rect = split.value.getBoundingClientRect()
  resize(
    100 *
      (vertical.value
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width),
  )
}
</script>

<template>
  <slot v-if="!english" :stem="content" />
  <div
    v-else
    class="english-study"
    :class="{
      translated,
      reading: passage,
      matching: passage?.id.endsWith('-M'),
    }"
  >
    <div
      v-if="passage"
      ref="split"
      class="panes"
      :class="{ vertical, dragging }"
      :style="{
        '--portion':
          (hiddenPanel === 'question'
            ? 100
            : hiddenPanel === 'article'
              ? 0
              : ratio) + '%',
      }"
    >
      <section
        :key="passage.id"
        aria-label="阅读材料"
        :inert="hiddenPanel === 'article'"
        class="piece article"
      >
        <QuestionContent class="p-4" :html="passage.article" />
      </section>
      <div
        class="divider"
        role="separator"
        aria-label="调整文章与题目大小"
        :tabindex="hiddenPanel ? -1 : 0"
        :aria-orientation="vertical ? 'horizontal' : 'vertical'"
        :aria-valuenow="ratio"
        aria-valuemin="22"
        aria-valuemax="78"
        :aria-hidden="!!hiddenPanel"
        @pointerdown="start"
        @pointermove="move"
        @lostpointercapture="dragging = false"
        @dblclick="resize(52)"
        @keydown.left.up.stop.prevent="resize(ratio - 4)"
        @keydown.right.down.stop.prevent="resize(ratio + 4)"
      />
      <section
        :key="pid"
        class="piece question"
        aria-label="题目"
        :inert="hiddenPanel === 'question'"
      >
        <div class="p-4"><slot :stem="passage.stem" /></div>
      </section>
    </div>
    <slot v-else :stem="content" />
    <div class="controls flex shrink-0 items-center justify-center gap-2 py-1">
      <template v-if="passage">
        <UButton
          v-for="panel in ['article', 'question'] as const"
          :key="panel"
          :icon="
            panel === 'article' ? 'i-lucide-book-open' : 'i-lucide-list-checks'
          "
          :color="hiddenPanel === panel ? 'neutral' : 'primary'"
          :variant="hiddenPanel === panel ? 'ghost' : 'soft'"
          :aria-pressed="hiddenPanel !== panel"
          :aria-label="panel === 'article' ? '显示文章' : '显示题目'"
          :title="
            (hiddenPanel === panel ? '显示' : '收起') +
            (panel === 'article' ? '文章' : '题目')
          "
          @click="toggle(panel)"
        />
      </template>
      <UButton
        icon="i-lucide-languages"
        :color="translated ? 'primary' : 'neutral'"
        :variant="translated ? 'soft' : 'ghost'"
        aria-label="显示中文翻译"
        :title="translated ? '隐藏中文翻译' : '显示中文翻译'"
        :aria-pressed="translated"
        @click="translated = !translated"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.english-study {
  &:not(.translated) :deep(.english-translation) {
    display: none;
  }
  :deep(.english-translation) {
    color: var(--color-base--subtle);
    font-size: 0.92em;
    margin: 0.15em 0 0.7em;
  }
  &.reading {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .controls {
    border-top: 1px solid var(--border-color-base);
    margin-top: 0.5rem;
    button {
      min-width: 36px;
      min-height: 36px;
      justify-content: center;
    }
  }
  &.matching .piece :deep(.question-options) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(4.5em, 100%), 1fr));
    .question-option {
      justify-content: center;
    }
    .question-option-number {
      margin: 0;
      padding: 0;
    }
    .question-option-content {
      display: none;
    }
  }
}
.panes {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  &.vertical {
    flex-direction: column;
  }
  &.dragging {
    user-select: none;
  }
}
.piece {
  min-height: 0;
  min-width: 0;
  overflow: auto;
  overscroll-behavior: contain;
  &[inert] {
    opacity: 0;
    overflow: hidden;
  }
}
.article {
  flex: 0 0 var(--portion);
}
.question {
  flex: 1;
}
.divider {
  flex: none;
  width: 20px;
  margin-inline: -10px;
  position: relative;
  cursor: col-resize;
  touch-action: none;
  display: grid;
  place-items: center;
  background: linear-gradient(var(--border-color-base) 0 0) center/1px 100%
    no-repeat;
  &[aria-hidden='true'] {
    visibility: hidden;
  }
  &::after {
    content: '';
    width: 4px;
    height: 38px;
    border-radius: 4px;
    background: var(--color-base--subtle);
  }
  &:hover::after,
  &:focus-visible::after,
  &:active::after {
    background: var(--color-primary);
  }
}
.vertical .divider {
  width: auto;
  height: 20px;
  margin: -10px 0;
  cursor: row-resize;
  background-size: 100% 1px;
  &::after {
    width: 38px;
    height: 4px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .panes:not(.dragging) .piece {
    transition:
      flex-basis 200ms ease,
      opacity 150ms ease;
  }
  .controls :deep(button:active) {
    transform: scale(0.9);
  }
}
</style>

<style lang="scss">
.question-render-wrapper
  .question-render-questions
  .question-render-question:has(> .english-study.reading) {
  padding: 0;
  overflow: hidden;
}
.question-render-wrapper:has(.question-render-tools > .question-answer)
  .question-render-questions
  .question-render-question:has(> .english-study.reading) {
  padding-bottom: var(--page-container-practice-answer-height);
}
</style>
