<script lang="ts">
import { defineComponent } from 'vue'
import StudyWorkspace from '@/components/question/StudyWorkspace.vue'

export default defineComponent({
  name: 'PracticeView',
  components: {
    StudyWorkspace,
  },
})
</script>

<template>
  <div class="page-container-slide page-practice">
    <StudyWorkspace mode="practice" />
  </div>
</template>

<style lang="scss" scoped>
.page-practice {
  padding: 0 !important;
}
</style>
