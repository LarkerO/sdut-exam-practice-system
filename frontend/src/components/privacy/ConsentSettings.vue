<script setup lang="ts">
import { withdrawalOpen } from '@/services/privacy'
</script>
<template>
  <section class="mb-6 space-y-3" id="privacy-consent">
    <h2 class="font-semibold">用户协议与隐私政策</h2>
    <div class="flex flex-wrap gap-2">
      <UButton to="/privacy" color="neutral" variant="outline"
        >阅读用户协议与隐私政策</UButton
      >
      <UButton color="error" variant="outline" @click="withdrawalOpen = true"
        >撤回用户协议与隐私政策同意</UButton
      >
    </div>
  </section>
</template>
