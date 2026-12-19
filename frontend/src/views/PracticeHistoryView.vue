<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from 'vue'
import PracticeHistory from '@/components/question/PracticeHistory.vue'
import QuestionPageLoading from '@/components/question/QuestionPageLoading.vue'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import type { PracticeSession } from '@/services/practice-sessions'
const QuestionRender = defineAsyncComponent({
  loader: () => import('@/components/question/QuestionRender.vue'),
  loadingComponent: QuestionPageLoading,
  errorComponent: QuestionPageLoading,
  delay: 0,
})
const active = ref<PracticeSession | null>(null)
const reviewing = ref(false)
const version = ref(0)
let owner = studyScope()
watch(studyRecordVersion, () => {
  if (owner !== studyScope()) {
    owner = studyScope()
    back()
  }
})
function open(session: PracticeSession, review: boolean) {
  active.value = session
  reviewing.value = review
}
function back() {
  active.value = null
  version.value++
}
</script>

<template>
  <div
    class="page-container-slide flex min-h-0 flex-col"
    :class="{ '!p-0': active }"
  >
    <QuestionRender
      v-if="active"
      :key="`${active.id}:${reviewing}`"
      :session="active.config"
      :practice-session="
        reviewing || active.mode === 'mock' ? active : undefined
      "
      :resume-session="
        !reviewing && active.mode === 'instant' ? active : undefined
      "
      :review-only="reviewing"
      @review="open($event, true)"
      @back="back"
    />
    <div
      v-else
      class="min-h-0 flex-1 overflow-y-auto p-4 text-(--color-base) sm:p-6"
    >
      <div class="mb-5 flex items-center gap-3">
        <UButton
          to="/practice"
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-left"
          >返回刷题</UButton
        >
        <h1 class="text-xl font-semibold">刷题记录</h1>
      </div>
      <PracticeHistory
        :key="version"
        @open="open($event, true)"
        @resume="open($event, false)"
      />
    </div>
  </div>
</template>
