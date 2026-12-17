<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import qrcode from 'qrcode-generator'
import { toBlob } from 'html-to-image'
import { useQuestionStore } from '@/stores/question'
import QuestionContent from './QuestionContent.vue'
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
const answers = (index: number) => {
  const ids = q.type === 8 ? q.answer?.[index] : q.answer
  return (Array.isArray(ids) ? ids : [ids]).map(String)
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
      filter: (el) => el.tagName !== 'BUTTON',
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
      <StudyBookCover class="w-20 shrink-0" :title="title" :index="0" illustration-only />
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
        <div
          v-for="(option, i) in group.list"
          :key="option.id"
          class="flex gap-3 rounded-lg bg-(--color-surface-1) px-4 py-2"
        >
          <b class="text-(--color-primary)">{{
            option.xx || String.fromCharCode(65 + i)
          }}</b>
          <QuestionContent
            class="min-w-0 flex-1"
            :html="option.txt"
            :copy-code="false"
          />
        </div>
        <div
          v-if="!hideAnswer && group.list?.length"
          class="pt-1 text-sm font-semibold text-(--color-primary)"
        >
          参考答案　{{
            group.list
              .map((o, i) =>
                answers(index).includes(String(o.id))
                  ? o.xx || String.fromCharCode(65 + i)
                  : '',
              )
              .filter(Boolean)
              .join('、') || '待核对'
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
      class="mt-7 flex flex-col items-center gap-2 border-t border-(--border-color-base) pt-5"
    >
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
.poster :deep(button) {
  display: none;
}
</style>
