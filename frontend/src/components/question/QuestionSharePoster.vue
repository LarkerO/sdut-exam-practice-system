<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import qrcode from 'qrcode-generator'
import { toBlob } from 'html-to-image'
import { useQuestionStore } from '@/stores/question'
import QuestionContent from './QuestionContent.vue'
import QuestionOptions from './QuestionOptions.vue'
import { renderOptionAnswer } from '@/services/question-options'
import QuestionExplanation from './QuestionExplanation.vue'
import StudyBookCover from './StudyBookCover.vue'
import OjCodeEditor from './oj/OjCodeEditor.vue'
import { verdictMeta } from './oj/oj-meta'
import type { ShareSheet } from './share-types'

const props = defineProps<ShareSheet>()
const emit = defineEmits<{ done: [blob: Blob]; failed: [error: unknown] }>()
const root = ref<HTMLElement>()
const store = useQuestionStore()
const q = props.question
const title = store.renderQuestionSubject(q.course, q.subject) || '题目分享'
const programming = q.type === 10 || q.type === 11
const qr = qrcode(0, 'M')
qr.addData(props.url)
qr.make()
const qrImage = qr.createDataURL(5, 20)
const groups =
  q.type === 8 ? (q.sub_options ?? []) : [{ list: q.options ?? [], tg: '' }]
function groupIds(
  values: ShareSheet['choice'] | null | undefined,
  index: number,
) {
  const ids = q.type === 8 ? values?.[index] : values
  return ids == null ? [] : [ids].flat(2).map(String)
}
const result = computed(() => {
  const item = props.oj?.result
  if (!item) return props.oj?.error ? '判题结果暂不可用' : '暂无判题结果'
  const parts = [
    item.mode === 'submit' ? '提交' : '运行样例',
    verdictMeta(item.status, item.verdict).label,
  ]
  if (item.results?.length)
    parts.push(
      '通过 ' +
        item.results.filter((r) => r.verdict === 'AC').length +
        '/' +
        item.results.length,
    )
  if (item.mode === 'submit' && item.score !== null)
    parts.push('得分 ' + item.score + '/' + item.maxScore)
  if (item.sourceCode !== props.oj?.code) parts.push('判题代码与当前代码不同')
  return parts.join(' · ')
})
const fallback = ref(false)
async function capture() {
  try {
    await nextTick()
    const node = root.value!
    await Promise.all(
      Array.from(node.querySelectorAll('img'), async (img) => {
        img.loading = 'eager'
        await img.decode()
      }),
    )
    await document.fonts.ready
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )
    if (
      props.oj?.code &&
      (node.querySelector('textarea') ||
        node.querySelectorAll('.cm-line').length !==
          props.oj.code.split(/\r?\n/).length)
    ) {
      fallback.value = true
      await nextTick()
    }
    for (const box of node.querySelectorAll<HTMLElement>(
      '.katex-display, table',
    )) {
      if (box.scrollWidth > box.clientWidth && box.clientWidth)
        box.style.zoom = String(box.clientWidth / box.scrollWidth)
    }
    const { offsetWidth: w, offsetHeight: h } = node
    const blob = await toBlob(node, {
      pixelRatio: Math.min(2, 16000 / h, Math.sqrt(15_000_000 / (w * h))),
      preferredFontFormat: 'woff2',
      filter: (el) =>
        el.tagName !== 'BUTTON' || el.hasAttribute('data-question-option'),
    })
    if (!blob) throw new Error('PNG')
    emit('done', blob)
  } catch (error) {
    emit('failed', error)
  }
}
onMounted(() => {
  if (!props.oj?.code) void capture()
})
</script>
<template>
  <article
    ref="root"
    data-typography="question"
    class="poster w-[680px] bg-(--color-surface-0) p-9 text-[17px] leading-relaxed text-(--color-base)"
  >
    <header
      class="mb-6 flex items-center gap-5 border-b border-(--border-color-base) pb-5"
    >
      <div>
        <div class="text-sm font-semibold text-(--color-primary)">
          刷题 · {{ store.renderQuestionType(q.type) }}
        </div>
        <div class="mt-1 text-xl font-semibold">{{ title }}</div>
        <div class="mt-1 text-sm text-(--color-base--subtle)">
          {{ q.knowledge_label || q.category }}
        </div>
      </div>
    </header>
    <QuestionContent
      class="question-content"
      :html="q.content"
      :copy-code="false"
    />
    <template v-if="programming">
      <div class="mt-5 rounded-[10px] border border-(--border-color-base) p-4">
        <div class="mb-2 font-semibold">
          {{ q.type === 10 ? 'Python' : 'MySQL' }}
        </div>
        <pre v-if="fallback">{{ oj?.code }}</pre>
        <OjCodeEditor
          v-else-if="oj?.code"
          :model-value="oj.code"
          :language="q.type === 10 ? 'python' : 'mysql'"
          readonly
          @ready="capture"
        />
        <p v-else class="text-sm text-(--color-base--subtle)">
          {{ oj ? '尚未输入代码' : '前往练习页编写代码' }}
        </p>
        <p
          class="mt-3 border-t border-(--border-color-base) pt-3 text-sm font-medium"
        >
          {{ result }}
        </p>
      </div>
    </template>
    <template v-else>
      <div v-for="(group, index) in groups" :key="index" class="mt-4 space-y-2">
        <QuestionContent v-if="group.tg" :html="group.tg" :copy-code="false" />
        <QuestionOptions
          v-if="group.list?.length"
          :options="group.list"
          :type="q.type"
          :answer="groupIds(q.answer, index)"
          :choice="groupIds(choice, index)"
          :show-answer="!hideAnswer && groupIds(choice, index).length > 0"
          disabled
        />
        <div
          v-if="!hideAnswer && group.list?.length"
          class="pt-1 text-sm font-semibold text-(--color-primary)"
        >
          参考答案　{{
            renderOptionAnswer(group.list, groupIds(q.answer, index), q.type)
          }}
        </div>
      </div>
      <QuestionExplanation
        v-if="
          !hideAnswer &&
          (q.explanation ||
            q.solution_code ||
            q.method ||
            q.pitfall ||
            q.type === 3 ||
            q.type === 4)
        "
        :question="{ ...q, answer: q.answer?.flat() ?? [] }"
      />
    </template>
    <footer
      class="relative isolate -mx-9 mt-7 -mb-9 flex flex-col items-center gap-2 py-6"
    >
      <StudyBookCover :title="title" :index="0" banner />
      <img class="size-32" :src="qrImage" alt="题目二维码" />
      <small class="text-sm tracking-wider text-(--color-base--subtle)"
        >扫码看题 | 刷题</small
      >
    </footer>
  </article>
</template>
<style scoped>
.poster {
  overflow-wrap: anywhere;
}
.poster :deep(img) {
  max-width: 100%;
}
.poster :deep(pre),
.poster :deep(code),
.poster :deep(.cm-line) {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.poster :deep(.cm-editor),
.poster :deep(.cm-scroller) {
  height: auto;
  overflow: visible;
}
.poster :deep(table) {
  max-width: 100%;
  table-layout: fixed;
}
.poster :deep(.question-options) {
  display: grid;
  gap: 8px;
}
.poster :deep(.question-option) {
  display: flex;
  align-items: baseline;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--color-surface-2);
}
.poster :deep(.question-option-number) {
  font-weight: 600;
  padding: 0 6px;
  margin-right: 6px;
}
.poster :deep(.question-option.answer),
.poster :deep(.question-option.error) {
  background: var(--success-color);
  color: var(--color-surface-0);
  font-weight: 600;
}
.poster :deep(.question-option.error) {
  background: var(--failed-color);
}
.poster :deep(button:not([data-question-option])) {
  display: none;
}
</style>
