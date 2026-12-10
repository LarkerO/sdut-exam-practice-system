<script setup lang="ts">
import PrivacyContent from '@/content/PrivacyView.md'
import { withdrawalOpen } from '@/services/privacy'
import 'github-markdown-css/github-markdown.css'
</script>
<template>
  <div class="page-container-slide overflow-y-auto">
    <div class="page-container-title text-center">用户协议与隐私政策</div>
    <div class="privacy-markdown"><PrivacyContent /></div>
    <UButton
      class="mt-6"
      color="neutral"
      variant="outline"
      @click="withdrawalOpen = true"
      >撤回用户协议与隐私政策同意</UButton
    >
  </div>
</template>
<style scoped>
.privacy-markdown :deep(.markdown-body) {
  background: transparent;
  color: var(--color-base);
  --bgColor-muted: var(--color-surface-2);
  --borderColor-default: var(--border-color-base);
  --fgColor-accent: var(--color-primary);
}
</style>
