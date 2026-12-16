<script setup lang="ts">
import { ref, watch } from 'vue'
import { studyScope } from '@/idb/idb'
import { studyRecordVersion } from '@/services/study-changes'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'

const props = defineProps<{ pid?: string }>()
const userStore = useUserStore()
const notifyStore = useNotifyStore()
const removable = ref(false)
const busy = ref(false)
let version = 0

watch(
  [() => props.pid, studyRecordVersion],
  async ([pid]) => {
    const request = ++version
    const owner = studyScope()
    if (!pid) {
      removable.value = false
      return
    }
    try {
      const items = await userStore.getFolderContent('wrong')
      if (request === version && owner === studyScope())
        removable.value = items.some((item) => item.pid === pid)
    } catch {
      if (request === version) removable.value = false
    }
  },
  { immediate: true },
)

async function remove() {
  const pid = props.pid
  if (!pid || !removable.value || busy.value) return
  busy.value = true
  try {
    const removed = await userStore.deleteWrong(pid)
    if (removed) {
      if (props.pid === pid) removable.value = false
      notifyStore.addMessage('success', '已移出错题集')
    }
  } catch {
    notifyStore.addMessage('failed', '本机错题未能移除，请重试')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UButton
    v-if="pid && removable"
    color="neutral"
    variant="ghost"
    icon="i-lucide-trash-2"
    aria-label="移出错题集"
    :loading="busy"
    v-tippy="{ appendTo: 'parent', content: '移出错题集', touch: false }"
    @click="remove"
  />
</template>
