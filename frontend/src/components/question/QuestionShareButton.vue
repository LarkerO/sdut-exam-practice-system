<script setup lang="ts">
import { getCurrentInstance, h, onBeforeUnmount, ref, render, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { OjSnapshot, ShareQuestion, ShareSheet } from './share-types'

const props = defineProps<{
  question?: ShareQuestion | null
  oj?: { shareSnapshot: () => OjSnapshot }
  choice?: string[] | string[][] | null
  hideAnswer?: boolean
}>()
const router = useRouter()
const context = getCurrentInstance()!.appContext
const open = ref(false)
const preview = ref('')
const message = ref('')
const failed = ref(false)
let png: Blob | undefined
let version = 0

function reset() {
  version++
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
  png = undefined
  message.value = ''
  failed.value = false
}
watch(open, (value) => {
  if (!value) reset()
})
watch(
  () => props.question?.pid,
  () => {
    open.value = false
  },
)
onBeforeUnmount(reset)

async function generate(sheet: ShareSheet) {
  const { default: Poster } = await import('./QuestionSharePoster.vue')
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none'
  host.setAttribute('aria-hidden', 'true')
  document.body.append(host)
  try {
    return await new Promise<Blob>((resolve, reject) => {
      const node = h(Poster, { ...sheet, onDone: resolve, onFailed: reject })
      node.appContext = context
      render(node, host)
    })
  } finally {
    render(null, host)
    host.remove()
  }
}

async function copy(image: Blob | Promise<Blob>, id: number) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })])
    if (id === version) message.value = '图片已复制到剪贴板'
  } catch {
    if (id === version)
      message.value = '浏览器未允许复制，可重试或长按保存图片。'
  }
}

function download() {
  if (!preview.value) return
  const a = document.createElement('a')
  a.href = preview.value
  a.download =
    '题目-' + props.question?.pid.replace(/[^a-zA-Z0-9_-]/g, '-') + '.png'
  a.click()
}

async function share() {
  if (!props.question) return
  reset()
  open.value = true
  const id = version
  const url = new URL(
    router.resolve({ name: 'view', query: { pid: props.question.pid } }).href,
    location.origin,
  ).href
  const image = generate({
    question: props.question,
    choice: props.choice?.map((item) =>
      Array.isArray(item) ? [...item] : item,
    ) as ShareSheet['choice'],
    url,
    oj: props.oj?.shareSnapshot(),
    hideAnswer: props.hideAnswer,
  }).then((blob) => {
    if (id !== version) throw new Error('Cancelled')
    return blob
  })
  // Register during the click, while browsers still grant transient user activation.
  void copy(image, id)
  try {
    const blob = await image
    if (id !== version) return
    png = blob
    preview.value = URL.createObjectURL(blob)
    download()
  } catch {
    if (id === version) failed.value = true
  }
}
</script>
<template>
  <UButton
    v-if="question"
    color="neutral"
    variant="ghost"
    icon="i-lucide-share-2"
    aria-label="分享题目"
    v-tippy="{ appendTo: 'parent', content: '分享题目' }"
    @click="share"
  />
  <UModal
    v-model:open="open"
    title="分享题目"
    description="生成后自动复制图片并下载 PNG"
    :ui="{ body: 'min-h-0 overflow-y-auto', footer: 'flex-wrap justify-end' }"
  >
    <template #body>
      <img
        v-if="preview"
        :src="preview"
        alt="题目分享图片"
        class="w-full rounded-[10px] border border-(--border-color-base)"
      />
      <div v-else class="flex items-center justify-center gap-2 py-12 text-sm">
        <template v-if="failed"
          >图片生成失败，请检查题目图片能否加载。<UButton
            variant="soft"
            @click="share"
            >重试</UButton
          ></template
        >
        <template v-else
          ><UIcon
            name="i-lucide-loader-circle"
            class="animate-spin"
          />正在生成图片…</template
        >
      </div>
    </template>
    <template #footer>
      <span
        v-if="preview"
        role="status"
        class="mr-auto text-xs text-(--color-base--subtle)"
        >{{ message }}</span
      >
      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-copy"
        :disabled="!preview"
        @click="png && copy(png, version)"
        >复制图片</UButton
      >
      <UButton icon="i-lucide-download" :disabled="!preview" @click="download"
        >下载 PNG</UButton
      >
    </template>
  </UModal>
</template>
