<script setup lang="ts">
defineProps<{ error?: Error }>()
</script>
<template>
  <div
    class="p-5 text-sm text-(--color-base--subtle)"
    :role="error ? 'alert' : 'status'"
  >
    {{
      error
        ? '题目页面加载失败，请检查网络并刷新重试。本机记录已保留。'
        : '正在加载题目页面…'
    }}
  </div>
</template>
