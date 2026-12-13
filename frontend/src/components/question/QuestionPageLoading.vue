<script setup lang="ts">
import StudySpinner from './StudySpinner.vue'
defineProps<{ error?: Error }>()
</script>
<template>
  <div
    v-if="error"
    role="alert"
    class="p-5 text-sm text-(--color-base--subtle)"
  >
    题目页面加载失败，请检查网络并刷新重试。本机记录已保留。
  </div>
  <StudySpinner v-else />
</template>
