<script lang="ts">
import { defineComponent } from 'vue'
import StudyWorkspace from '@/components/question/StudyWorkspace.vue'

export default defineComponent({
  name: 'AllQuestionsView',
  components: {
    StudyWorkspace,
  },
})
</script>

<template>
  <div class="page-container-slide page-view">
    <StudyWorkspace mode="view" />
  </div>
</template>

<style lang="scss" scoped>
.page-view {
  padding: 0 !important;
}
</style>
