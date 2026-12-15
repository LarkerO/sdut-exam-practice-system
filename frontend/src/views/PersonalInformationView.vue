<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { studyScope } from '@/idb/idb'
import { useUserStore } from '@/stores/user'
import {
  inventoryIntroduction,
  calendarDay,
  sharingItems,
  loadPersonalInformation,
  type InformationSnapshot,
} from '@/services/personal-information'

const user = useUserStore()
const snapshot = ref<InformationSnapshot>()
const loading = ref(false)
const downloading = ref(false)
const error = ref('')
let loadVersion = 0
async function refresh() {
  const version = ++loadVersion
  loading.value = true
  snapshot.value = undefined
  error.value = ''
  try {
    const next = await loadPersonalInformation()
    if (version === loadVersion) snapshot.value = next
  } catch (reason) {
    if (version === loadVersion)
      error.value =
        reason instanceof Error ? reason.message : '清单加载失败，请重试'
  } finally {
    if (version === loadVersion) loading.value = false
  }
}
watch(() => [user.profile.uuid, user.login.isLogged], refresh)
onMounted(refresh)
async function download() {
  downloading.value = true
  error.value = ''
  try {
    // Refresh for the export so the document is never silently based on an
    // earlier account or an outdated network state.
    const current = await loadPersonalInformation()
    if (current.owner !== 'guest' && !current.cloudStatus.startsWith('已获取'))
      throw new Error(
        '云端清单尚未获取，暂不能生成完整 PDF，请恢复网络或重新登录后重试。',
      )
    const { createPersonalInformationPdf } =
      await import('@/services/personal-information-pdf')
    const blob = await createPersonalInformationPdf(current)
    if (current.owner !== studyScope())
      throw new Error('账号已切换，请重新申请下载')
    snapshot.value = current
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `个人信息清单-${current.generatedAt.slice(0, 10)}.pdf`
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  } catch (reason) {
    error.value =
      reason instanceof Error ? reason.message : 'PDF 生成失败，请重试'
  } finally {
    downloading.value = false
  }
}
const sharingFields = [
  ['第三方主体名称', 'entity'],
  ['共享类型', 'type'],
  ['共享信息', 'information'],
  ['使用目的', 'purpose'],
  ['使用场景', 'scenario'],
  ['共享方式', 'method'],
  ['涉及权限', 'permissions'],
] as const
</script>

<template>
  <div class="page-container-slide overflow-y-auto" data-clarity-mask="true">
    <div class="mx-auto max-w-5xl space-y-6 text-[var(--color-base)]">
      <div
        class="space-y-2 text-sm leading-relaxed text-[var(--color-base--subtle)]"
      >
        <p>{{ inventoryIntroduction }}</p>
        <p>
          个人信息收集更新时间：{{
            calendarDay(snapshot?.generatedAt || new Date().toISOString())
          }}
        </p>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-xl font-semibold">已收集个人信息清单</h1>
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          :loading="loading"
          :disabled="downloading"
          @click="refresh"
          >刷新清单</UButton
        >
      </div>
      <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>
      <p
        v-if="loading"
        role="status"
        class="text-sm text-[var(--color-base--subtle)]"
      >
        正在读取当前账号与本机清单…
      </p>
      <template v-if="snapshot">
        <p role="status" class="text-sm text-[var(--color-base--subtle)]">
          {{ snapshot.cloudStatus }}
        </p>
        <p class="text-sm leading-relaxed text-[var(--color-base--subtle)]">
          本机与云端分别统计，不能相加作为操作次数。新版本记录成功新增或变更的记录次数（阅读为保存次数、分析为
          SDK
          初始化次数），不统计查看、忽略的重复同步及删除。历史次数未知；清单仅覆盖当前账号和当前浏览器，不展示安全凭据。外观偏好及旧会话未完整留痕时显示“已收集”。
        </p>
        <section
          v-for="module in [
            ...new Set(snapshot.items.map((item) => item.module)),
          ]"
          :key="module"
          class="space-y-3"
        >
          <h2 class="text-base font-semibold">{{ module }}</h2>
          <div class="grid gap-3 lg:grid-cols-2">
            <article
              v-for="item in snapshot.items.filter(
                (item) => item.module === module,
              )"
              :key="item.category"
              class="rounded-[10px] border border-[var(--border-color-base)] bg-[var(--color-surface-0)] p-4"
            >
              <h3 class="mb-3 font-medium">{{ item.name }}</h3>
              <dl
                class="grid grid-cols-[6em_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm leading-relaxed"
              >
                <dt class="text-[var(--color-base--subtle)]">使用目的</dt>
                <dd>{{ item.purpose }}</dd>
                <dt class="text-[var(--color-base--subtle)]">使用场景</dt>
                <dd>{{ item.scenario }}</dd>
                <dt class="text-[var(--color-base--subtle)]">收集次数</dt>
                <dd>{{ item.count }}</dd>
                <dt class="text-[var(--color-base--subtle)]">收集内容</dt>
                <dd class="break-words" data-typography="preserve">
                  {{ item.content
                  }}<RouterLink
                    v-if="item.href"
                    :to="item.href"
                    class="mt-1 block text-[var(--color-primary)] underline"
                    >[{{
                      item.content.match(/前往“[^”]+”查看/)?.[0] ||
                      '前往对应页面查看'
                    }}]</RouterLink
                  >
                </dd>
                <dt class="text-[var(--color-base--subtle)]">最近收集时间</dt>
                <dd>{{ item.lastCollected }}</dd>
              </dl>
            </article>
          </div>
        </section>
      </template>
      <section class="space-y-4">
        <h2 class="text-xl font-semibold">第三方共享个人信息清单</h2>
        <article
          v-for="item in sharingItems"
          :key="item.name"
          class="rounded-[10px] border border-[var(--border-color-base)] p-4"
        >
          <h3 class="mb-3 font-medium">{{ item.name }}</h3>
          <dl
            class="grid grid-cols-[7em_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm leading-relaxed"
          >
            <template v-for="[label, field] in sharingFields" :key="field"
              ><dt class="text-[var(--color-base--subtle)]">{{ label }}</dt>
              <dd>{{ item[field] }}</dd></template
            >
            <dt class="text-[var(--color-base--subtle)]">
              第三方个人信息处理规则
            </dt>
            <dd>
              <a
                :href="item.rules"
                target="_blank"
                rel="noopener noreferrer"
                class="text-[var(--color-primary)] underline"
                >查看 {{ item.name }} 隐私政策</a
              >
            </dd>
          </dl>
        </article>
      </section>
      <section class="space-y-3 pb-6">
        <h2 class="text-xl font-semibold">个人信息下载</h2>
        <p class="text-sm leading-relaxed text-[var(--color-base--subtle)]">
          申请后将在当前浏览器生成
          PDF，包含个人信息收集清单表格、查看链接、第三方共享清单及生成时间。访客下载本机清单；已登录用户需成功获取云端清单。文件包含您的个人信息，请妥善保管；查看链接需要登录对应账号。
        </p>
        <UButton
          :loading="downloading"
          :disabled="loading || !snapshot"
          icon="i-lucide-download"
          @click="download"
          >申请下载个人信息</UButton
        >
      </section>
    </div>
  </div>
</template>
