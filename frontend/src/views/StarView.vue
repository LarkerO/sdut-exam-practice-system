<script setup lang="ts">
import StudyWorkspace from '@/components/question/StudyWorkspace.vue'
</script>
<template>
  <div class="page-container-slide page-star">
    <StudyWorkspace mode="view" favorites />
  </div>
</template>
<style lang="scss" scoped>
.page-star {
  padding: 0 !important;
}
</style>
