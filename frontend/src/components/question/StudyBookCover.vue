<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    index?: number
    icon?: string
    selected?: boolean
    compact?: boolean
  }>(),
  { index: 0, icon: 'i-lucide-book-open', selected: false, compact: false },
)
</script>
<template>
  <span
    class="relative flex aspect-[3/4] flex-col overflow-hidden rounded-r-md border border-(--border-color-base--darker) shadow-md transition group-hover:-translate-y-1"
    :class="
      selected
        ? 'ring-2 ring-(--color-primary) ring-offset-4 ring-offset-(--color-surface-0)'
        : ''
    "
    :style="{
      '--book-accent': `hsl(calc(var(--color-primary__h) + ${(index % 5) * 27 - 50}) 32% 46%)`,
      background:
        'color-mix(in srgb, var(--book-accent) 32%, var(--color-surface-1))',
    }"
  >
    <span
      class="absolute inset-y-0 left-0 w-2 border-r border-(--border-color-base--darker) bg-(--border-color-base)"
    />
    <span
      class="bg-(--background-color-overlay--lighter) leading-5 font-semibold"
      :class="
        compact
          ? 'mt-3 min-h-10 py-2 pr-2 pl-4 text-xs sm:mt-5 sm:min-h-16 sm:py-3 sm:pl-5 sm:text-sm'
          : 'mt-5 min-h-16 py-3 pr-2 pl-5 text-sm'
      "
      >{{ title }}</span
    >
    <UIcon
      v-if="icon === 'i-lucide-book-open'"
      name="i-lucide-book-open"
      class="ml-auto text-(--color-primary) opacity-60"
      :class="
        compact
          ? 'my-3 mr-2 size-8 sm:my-5 sm:mr-4 sm:size-12'
          : 'my-5 mr-4 size-12'
      "
    />
    <UIcon
      v-else
      :name="icon"
      class="ml-auto text-(--color-primary) opacity-60"
      :class="
        compact
          ? 'my-3 mr-2 size-8 sm:my-5 sm:mr-4 sm:size-12'
          : 'my-5 mr-4 size-12'
      "
    />
    <UIcon
      v-if="selected"
      name="i-lucide-circle-check"
      class="absolute right-2 bottom-2 size-5 text-(--color-primary)"
    />
  </span>
</template>
