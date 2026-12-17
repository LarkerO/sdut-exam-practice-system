<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from 'vue'
import ViewHistory from '@/components/question/ViewHistory.vue'
import QuestionPageLoading from '@/components/question/QuestionPageLoading.vue'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import type { ViewSession } from '@/services/view-sessions'

const QuestionView = defineAsyncComponent({
  loader: () => import('@/components/question/QuestionView.vue'),
  loadingComponent: QuestionPageLoading,
  errorComponent: QuestionPageLoading,
  delay: 0,
})

const active = ref<ViewSession | null>(null)
const version = ref(0)
let owner = studyScope()

watch(studyRecordVersion, () => {
  if (owner !== studyScope()) {
    owner = studyScope()
    back()
  }
})

function open(session: ViewSession) {
  active.value = session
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
    <QuestionView
      v-if="active"
      :key="active.id"
      :session="active.config"
      :resume-session="active"
      @back="back"
    />
    <div
      v-else
      class="min-h-0 flex-1 overflow-y-auto p-4 text-(--color-base) sm:p-6"
    >
      <div class="mb-5 flex items-center gap-3">
        <UButton
          to="/view"
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-left"
          >返回背题</UButton
        >
        <h1 class="text-xl font-semibold">背题记录</h1>
      </div>
      <ViewHistory :key="version" @resume="open" />
    </div>
  </div>
</template>
