<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'
import {
  cloudRecordKinds,
  type LocalRecordKind,
  type CloudRecordKind,
} from '@/services/record-maintenance'
import { clearAllOjDrafts } from '@/services/oj-drafts'
import { clearOjSubmissions, extractOjError } from '@/services/oj'
import { studyScope } from '@/idb/idb'
const user = useUserStore()
const notify = useNotifyStore()
const open = ref(false)
const target = ref<'local' | 'cloud'>('local')
const selected = ref<LocalRecordKind[]>([])
const busy = ref(false)
const ojOpen = ref(false)
const ojTarget = ref<'drafts' | 'cloud'>('drafts')
const ojBusy = ref(false)
const items: { key: LocalRecordKind; label: string; description: string }[] = [
  { key: 'progress', label: '刷题完成进度', description: '刷题已完成标记' },
  {
    key: 'wrong',
    label: '刷题错题',
    description: '刷题答错记录（不影响收藏与记忆错题）',
  },
  {
    key: 'favorite',
    label: '收藏题目',
    description: '手动收藏标记（不影响错题）',
  },
  {
    key: 'attempts',
    label: '刷题作答记录',
    description: '刷题与模拟测试记录、答案、分析和个人统计',
  },
  {
    key: 'memory',
    label: '记忆记录',
    description: '记忆阶段、复习安排、记忆错题与作答历史（不影响刷题）',
  },
  {
    key: 'annotations',
    label: '背诵标记',
    description: '高亮、划线和挖空标记',
  },
  {
    key: 'reading',
    label: '阅读位置与筛选',
    description: '各科目背题记录、阅读位置、筛选和题序',
  },
  {
    key: 'cache',
    label: '题库缓存',
    description: '本浏览器共享的题目和题目目录缓存',
  },
]
const options = computed(() =>
  items.filter(
    (item) =>
      target.value === 'local' ||
      cloudRecordKinds.includes(item.key as CloudRecordKind),
  ),
)
const pausesSync = computed(
  () =>
    target.value === 'cloud' ||
    selected.value.some((kind) =>
      cloudRecordKinds.includes(kind as CloudRecordKind),
    ),
)
function show(value: 'local' | 'cloud') {
  target.value = value
  selected.value = []
  open.value = true
}
function showOj(value: 'drafts' | 'cloud') {
  ojTarget.value = value
  ojOpen.value = true
}
function toggle(key: LocalRecordKind, checked: boolean | string) {
  selected.value =
    checked === true
      ? [...new Set([...selected.value, key])]
      : selected.value.filter((item) => item !== key)
}
watch(
  () => user.profile.uuid,
  () => {
    open.value = false
    selected.value = []
    ojOpen.value = false
  },
)
async function clear() {
  if (!selected.value.length || busy.value) return
  busy.value = true
  try {
    if (target.value === 'cloud')
      await user.clearCloudRecords(selected.value as CloudRecordKind[])
    else await user.clearLocalRecords(selected.value)
    open.value = false
    notify.addMessage(
      'success',
      pausesSync.value ? '所选记录已清除，自动同步已暂停' : '所选内容已清除',
    )
  } catch {
    notify.addMessage('failed', '清理未完成，请检查连接后重试')
  } finally {
    busy.value = false
  }
}
async function clearOj() {
  if (ojBusy.value) return
  ojBusy.value = true
  try {
    if (ojTarget.value === 'drafts') {
      const removed = await clearAllOjDrafts(studyScope())
      ojOpen.value = false
      notify.addMessage(
        'success',
        removed > 0
          ? `已清除 ${removed} 份本地代码草稿`
          : '当前没有本地代码草稿',
      )
    } else {
      const result = await clearOjSubmissions()
      ojOpen.value = false
      const suffix =
        result.skippedActive > 0
          ? `（另有 ${result.skippedActive} 条正在判题中，已保留）`
          : ''
      notify.addMessage(
        'success',
        `已清除 ${result.deleted} 条云端代码提交历史${suffix}`,
      )
    }
  } catch (cause) {
    notify.addMessage('failed', extractOjError(cause, '清理未完成，请稍后重试'))
  } finally {
    ojBusy.value = false
  }
}
</script>
<template>
  <section class="mb-6 space-y-3">
    <h2 class="font-semibold">学习记录管理</h2>
    <p class="text-sm text-(--color-base--subtle)">
      按项目清理当前账号或游客的记录，保留未勾选的内容。
    </p>
    <div class="flex flex-wrap gap-2">
      <UButton color="neutral" variant="outline" @click="show('local')"
        >清除本地记录</UButton
      >
      <UButton
        v-if="user.login.isLogged"
        color="neutral"
        variant="outline"
        @click="show('cloud')"
        >清除云端记录</UButton
      >
      <UButton color="neutral" variant="outline" @click="showOj('drafts')"
        >清除本地代码草稿</UButton
      >
      <UButton
        v-if="user.login.isLogged"
        color="neutral"
        variant="outline"
        @click="showOj('cloud')"
        >清除云端代码历史</UButton
      >
    </div>
    <UModal
      v-model:open="open"
      :dismissible="!busy"
      :title="target === 'cloud' ? '清除云端记录' : '清除本地记录'"
      description="选择需要清除的项目，可多选。未选择的内容将保留。"
      :ui="{ content: 'max-w-lg' }"
    >
      <template #body>
        <div class="space-y-4">
          <UCheckbox
            v-for="item in options"
            :key="item.key"
            :model-value="selected.includes(item.key)"
            :label="item.label"
            :description="item.description"
            :disabled="busy"
            @update:model-value="toggle(item.key, $event)"
          />
          <p class="text-sm text-(--color-base--subtle)">
            {{
              target === 'cloud'
                ? '云端清理无法撤销，同时移除本机对应的旧记录，避免重新回传。其他设备同步时也会清除对应记录，包含其未同步记录。'
                : '仅清理当前账号（未登录时为游客）的本地记录，云端保留。重新开启同步后，云端内容可能恢复到本机。'
            }}
          </p>
          <p v-if="pausesSync" class="text-sm text-(--color-base--subtle)">
            清理后暂停当前账号自动同步。未同步的所选记录清除后无法恢复。
          </p>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="busy"
            @click="open = false"
            >取消</UButton
          >
          <UButton
            color="error"
            :disabled="!selected.length"
            :loading="busy"
            @click="clear"
            >清除所选 {{ selected.length }} 项</UButton
          >
        </div>
      </template>
    </UModal>
    <UModal
      v-model:open="ojOpen"
      :dismissible="!ojBusy"
      :title="
        ojTarget === 'cloud' ? '清除云端代码提交历史' : '清除本地代码草稿'
      "
      :description="
        ojTarget === 'cloud'
          ? '此操作仅删除在线判题的代码提交历史与判题明细，无法撤销。'
          : '此操作仅删除当前账号在本机浏览器保存的代码草稿与在途恢复状态。'
      "
      :ui="{ content: 'max-w-lg' }"
    >
      <template #body>
        <p class="text-sm text-(--color-base--subtle)">
          {{
            ojTarget === 'cloud'
              ? '代码提交历史与普通刷题作答记录分开管理。清除后不会影响已同步的刷题作答记录与个人统计；正在排队或判题中的任务将被跳过保留。'
              : '清除后不会影响云端已提交的代码历史，也不会影响其他学习记录。'
          }}
        </p>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="ojBusy"
            @click="ojOpen = false"
            >取消</UButton
          >
          <UButton color="error" :loading="ojBusy" @click="clearOj">{{
            ojTarget === 'cloud' ? '确认清除云端代码历史' : '确认清除本地草稿'
          }}</UButton>
        </div>
      </template>
    </UModal>
  </section>
</template>
