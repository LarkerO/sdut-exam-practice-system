<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { studyScope } from '@/idb/idb'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'
import {
  clearSubjectFolder,
  type SubjectTarget,
  type SubjectFolder,
} from '@/services/subject-folder'
import StudySpinner from './StudySpinner.vue'
import StudyBookCover from './StudyBookCover.vue'
interface SubjectLesson {
  subject: number
  name: string
  count: number
  disabled?: boolean
}
interface SubjectGroup {
  title: string
  course: number
  lessons: SubjectLesson[]
}
const props = withDefaults(
  defineProps<{
    groups: SubjectGroup[]
    selected: { course: number; subject: number } | null
    loading?: boolean
    disabled?: boolean
    clearFolderKind?: SubjectFolder
    activity?: string
    description?: string
    countLabel?: string
  }>(),
  { activity: '练习', countLabel: '道题' },
)
const emit = defineEmits<{
  select: [course: number, subject: number]
  cleared: [target: SubjectTarget]
}>()
const user = useUserStore()
const notify = useNotifyStore()
const target = ref<SubjectTarget>()
const busy = ref(false)
let hold: { timer: number; x: number; y: number; id: number } | undefined
let suppressClick = false
let touchUntil = 0
function cancelHold() {
  if (hold) window.clearTimeout(hold.timer)
  hold = undefined
}
onBeforeUnmount(cancelHold)
function beginHold(e: PointerEvent, course: number, lesson: SubjectLesson) {
  cancelHold()
  suppressClick = false
  if (!props.clearFolderKind || !e.isPrimary || e.button !== 0) return
  touchUntil = e.pointerType === 'mouse' ? 0 : Date.now() + 6500
  const owner = studyScope()
  hold = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    timer: window.setTimeout(() => {
      cancelHold()
      suppressClick = true
      if (owner === studyScope() && document.visibilityState === 'visible')
        target.value = {
          owner,
          course,
          subject: lesson.subject,
          name: lesson.name,
        }
    }, 5200),
  }
}
function move(e: PointerEvent) {
  if (
    hold &&
    (e.pointerId !== hold.id ||
      Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10)
  )
    cancelHold()
}
function menu(e: MouseEvent, course: number, lesson: SubjectLesson) {
  if (!props.clearFolderKind) return
  e.preventDefault()
  // Touch browsers send a synthetic contextmenu well before the long press ends.
  if (
    Date.now() < touchUntil ||
    ('pointerType' in e && e.pointerType === 'touch')
  )
    return
  cancelHold()
  target.value = {
    owner: studyScope(),
    course,
    subject: lesson.subject,
    name: lesson.name,
  }
}
function choose(e: MouseEvent, course: number, subject: number) {
  if (!target.value && (!suppressClick || e.detail === 0))
    emit('select', course, subject)
  suppressClick = false
}
async function clearFolder() {
  const item = target.value
  const folder = props.clearFolderKind
  if (!item || !folder || busy.value) return
  busy.value = true
  try {
    const count = await clearSubjectFolder(item, folder)
    if (item.owner !== studyScope()) return
    if (count) user.scheduleSync()
    emit('cleared', item)
    const label = folder === 'favorite' ? '收藏' : '错题'
    notify.addMessage(
      'success',
      count
        ? '已清空该科目' + label + '，共 ' + count + ' 题'
        : '该科目暂无' + label,
    )
    target.value = undefined
  } catch {
    notify.addMessage('failed', '清空失败，请检查当前账号和本机存储后重试')
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">
    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-2xl font-semibold">选择科目</h1>
      <slot name="actions" />
    </div>
    <p class="mb-8 text-sm text-(--color-base--subtle)">
      {{ description || `选一本书，按自己的节奏${activity}。` }}
    </p>
    <slot />
    <StudySpinner v-if="loading" />
    <section v-for="group in groups" :key="group.course" class="mb-9">
      <h2 class="mb-4 text-base font-semibold">{{ group.title }}</h2>
      <div
        class="flex flex-wrap gap-5 sm:gap-7"
        role="group"
        :aria-label="group.title"
      >
        <button
          v-for="(lesson, index) in group.lessons"
          :key="lesson.subject"
          type="button"
          class="group relative w-32 cursor-pointer rounded-[10px] p-1 text-left outline-offset-4 disabled:cursor-default disabled:opacity-50 sm:w-36"
          :aria-pressed="
            selected?.course === group.course &&
            selected?.subject === lesson.subject
          "
          :aria-label="lesson.name"
          :disabled="disabled || lesson.disabled"
          :class="{
            'select-none [-webkit-touch-callout:none]': clearFolderKind,
          }"
          @contextmenu="menu($event, group.course, lesson)"
          @pointerdown="beginHold($event, group.course, lesson)"
          @pointermove="move"
          @pointercancel="cancelHold"
          @pointerleave="cancelHold"
          @pointerup="cancelHold"
          @click="choose($event, group.course, lesson.subject)"
        >
          <StudyBookCover
            :title="lesson.name"
            :index="index"
            :selected="
              selected?.course === group.course &&
              selected?.subject === lesson.subject
            "
          />
          <span class="mt-3 block text-xs text-(--color-base--subtle)"
            >{{ lesson.count }} {{ countLabel }}</span
          >
        </button>
      </div>
      <p
        v-if="!loading && !group.lessons.length"
        class="text-sm text-(--color-base--subtle)"
      >
        暂无科目
      </p>
    </section>
    <UModal
      :open="!!target"
      :title="clearFolderKind === 'favorite' ? '清空收藏夹？' : '清空错题集？'"
      :description="
        clearFolderKind === 'favorite'
          ? '将取消「' +
            (target?.name ?? '') +
            '」的全部收藏，保留错题和学习记录。此操作无法撤销。'
          : '将移除「' +
            (target?.name ?? '') +
            '」的全部错题，保留作答历史和复习计划。此操作无法撤销。'
      "
      :dismissible="!busy"
      @update:open="!$event && !busy && (target = undefined)"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            color="neutral"
            variant="outline"
            :disabled="busy"
            @click="target = undefined"
            >取消</UButton
          >
          <UButton color="error" :loading="busy" @click="clearFolder"
            >确定清空</UButton
          >
        </div>
      </template>
    </UModal>
  </div>
</template>
