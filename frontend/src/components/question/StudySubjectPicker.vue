<script setup lang="ts">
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
withDefaults(
  defineProps<{
    groups: SubjectGroup[]
    selected: { course: number; subject: number } | null
    loading?: boolean
    disabled?: boolean
    activity?: string
    description?: string
    countLabel?: string
  }>(),
  { activity: '练习', countLabel: '道题' },
)
const emit = defineEmits<{ select: [course: number, subject: number] }>()
const icons = [
  'i-lucide-book-open',
  'i-lucide-calculator',
  'i-lucide-languages',
  'i-lucide-landmark',
  'i-lucide-flask-conical',
  'i-lucide-cpu',
]
</script>
<template>
  <div class="min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">
    <h1 class="mb-2 text-2xl font-semibold">选择科目</h1>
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
          @click="emit('select', group.course, lesson.subject)"
        >
          <StudyBookCover
            :title="lesson.name"
            :index="index"
            :icon="icons[(index + (group.course - 1) * 3) % icons.length]"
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
  </div>
</template>
