<script setup lang="ts">
import StudyBookCover from './StudyBookCover.vue'
import type { RecitationUnit } from '@/types/recitation'
defineProps<{ subject: string; units: RecitationUnit[]; index: number }>()
const emit = defineEmits<{ open: [unitId: string] }>()
</script>
<template>
  <section
    class="recitation-subject-row grid grid-cols-[112px_minmax(0,1fr)] items-start gap-4 border-b border-(--border-color-base) py-6 last:border-b-0 sm:grid-cols-[144px_minmax(0,1fr)] sm:gap-7"
    :aria-label="subject"
  >
    <button
      type="button"
      class="group w-full rounded-[10px] p-1 text-left outline-offset-4"
      :aria-label="`开始背诵${subject}`"
      @click="units[0] && emit('open', units[0].id)"
    >
      <StudyBookCover :title="subject" :index="index" compact />
      <span class="mt-3 block text-xs text-(--color-base--subtle)"
        >{{ units.length }} 个知识点</span
      >
    </button>
    <div class="min-w-0">
      <h2 class="mb-2 font-semibold">{{ subject }}</h2>
      <ul class="divide-y divide-(--border-color-base)">
        <li v-for="unit in units" :key="unit.id">
          <UButton
            color="neutral"
            variant="ghost"
            class="w-full justify-between rounded-none px-1 py-3 text-left"
            trailing-icon="i-lucide-chevron-right"
            @click="emit('open', unit.id)"
          >
            <span class="min-w-0 whitespace-normal break-words"
              >{{ unit.title
              }}<span
                class="mt-1 block text-xs font-normal text-(--color-base--subtle)"
                >{{ unit.entries.length }} 条背诵内容</span
              ></span
            >
          </UButton>
        </li>
      </ul>
    </div>
  </section>
</template>
