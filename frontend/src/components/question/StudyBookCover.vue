<script setup lang="ts">
import { computed, useId } from 'vue'
import SubjectIllustration from './SubjectIllustration.vue'

const props = withDefaults(
  defineProps<{
    title: string
    index?: number
    selected?: boolean
    compact?: boolean
    banner?: boolean
  }>(),
  { index: 0, selected: false, compact: false },
)
// 背诵入口只提供标题，按学科关键词匹配，忽略版本后缀。
const subjects = [
  [/人工智能|计算思维|\bPTA\b/i, 'ai'],
  [/思想道德|法治|法律/, 'law'],
  [/化学/, 'chemistry'],
  [/线代|线性代数/, 'algebra'],
  [/计算机/, 'computer'],
  [/信息|通信/, 'information'],
  [/思政|思想政治/, 'civics'],
  [/政治/, 'politics'],
  [/英语|英文/, 'english'],
  [/语文|汉语言/, 'chinese'],
  [/数学|高数|微积分/, 'math'],
] as const
const subject = computed(
  () => subjects.find(([pattern]) => pattern.test(props.title))?.[1] ?? 'book',
)
// 每项为平铺单元的宽、高和路径。路径在相邻单元边界连续。
const patterns = {
  ai: [
    32,
    24,
    'M0 5H10L16 11H26M0 19H6L12 13M32 5H29L23 0M23 24L18 19H14M32 19H28M26 9a2 2 0 1 0 .01 0M14 17a2 2 0 1 0 .01 0',
  ],
  law: [24, 24, 'M0 12L12 0L24 12L12 24ZM7 12H17M12 7V17'],
  chemistry: [
    30,
    17.32,
    'M0 0H10L15 8.66L10 17.32H0M15 8.66H25L30 0M25 8.66L30 17.32',
  ],
  computer: [16, 16, 'M0 1H16M1 0V16M7 8H11M9 6V10'],
  information: [42, 12, 'M0 6Q10.5 -3 21 6T42 6'],
  civics: [24, 14, 'M0 2H21V12H5V7H14M24 2H23V14M23 0V2'],
  algebra: [32, 18, 'M0 0L32 18M0 18L32 0M16 0V18'],
  chinese: [
    32,
    16,
    'M0 16A16 16 0 0 1 32 16M5 16A11 11 0 0 1 27 16M10 16A6 6 0 0 1 22 16',
  ],
  math: [22, 22, 'M0 11H22M11 0V22M3 3H4M18 3H19M3 19H4M18 19H19'],
  english: [18, 18, 'M0 18L18 0M0 5L5 0M5 18L18 5'],
  politics: [28, 20, 'M0 10Q14 -8 28 10Q14 28 0 10ZM0 10H28'],
  book: [14, 14, 'M3 3h1M10 10h1'],
} as const
const patternId = useId()
const tile = computed(() => patterns[subject.value])
</script>
<template>
  <span
    class="flex flex-col overflow-hidden"
    :class="[
      banner
        ? 'absolute inset-0 -z-10 w-full'
        : 'relative aspect-[3/4] rounded-r-md border border-(--border-color-base--darker) shadow-md transition group-hover:-translate-y-1',
      selected
        ? 'ring-2 ring-(--color-primary) ring-offset-4 ring-offset-(--color-surface-0)'
        : '',
    ]"
    :style="{
      '--book-accent': `hsl(calc(var(--color-primary__h) + ${(index % 5) * 27 - 50}) 32% 46%)`,
      background:
        'color-mix(in srgb, var(--book-accent) 32%, var(--color-surface-1))',
    }"
  >
    <svg
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 size-full text-(--color-base)"
      style="
        mask-image: radial-gradient(
          ellipse 55% 35% at 53% 76%,
          transparent 25%,
          black 100%
        );
      "
      opacity="0.19"
    >
      <defs>
        <pattern
          :id="patternId"
          patternUnits="userSpaceOnUse"
          :width="tile[0]"
          :height="tile[1]"
        >
          <path
            :d="tile[2]"
            fill="none"
            stroke="currentColor"
            stroke-width=".9"
            stroke-linecap="round"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" :fill="`url(#${patternId})`" />
    </svg>
    <span
      class="absolute inset-y-0 left-0 w-2 border-r border-(--border-color-base--darker) bg-(--border-color-base)"
    />
    <span
      v-if="!banner"
      class="relative bg-(--background-color-overlay--lighter) leading-5 font-semibold"
      :class="
        compact
          ? 'mt-3 min-h-10 py-2 pr-2 pl-4 text-xs sm:mt-5 sm:min-h-16 sm:py-3 sm:pl-5 sm:text-sm'
          : 'mt-5 min-h-16 py-3 pr-2 pl-5 text-sm'
      "
      >{{ title }}</span
    >
    <span
      :class="
        banner
          ? 'absolute inset-y-5 left-10 w-36'
          : 'relative ml-2 min-h-0 flex-1'
      "
    >
      <SubjectIllustration
        :subject="subject"
        class="absolute inset-0 size-full"
      />
    </span>
    <UIcon
      v-if="selected"
      name="i-lucide-circle-check"
      class="absolute top-0.5 right-2 size-4 text-(--color-base)"
    />
  </span>
</template>
