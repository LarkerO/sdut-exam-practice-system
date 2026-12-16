<script setup lang="ts">
import { h, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useToast } from '@nuxt/ui/composables/useToast'
import {
  cookieAccepted,
  acceptCookies,
  agreementKey,
  withdrawalOpen,
  resetConsent,
} from '@/services/privacy'
import { useUserStore } from '@/stores/user'
import { useNotifyStore } from '@/stores/notify'
import { recordCollection } from '@/services/collection-ledger'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const user = useUserStore()
const busy = ref(false)
const error = ref('')
watch(
  () => route.path,
  (path) => {
    if (
      ![
        '/memory',
        '/practice',
        '/view',
        '/recitation',
        '/test',
        '/stat',
        '/export',
      ].some((p) => path === p || path.startsWith(p + '/')) ||
      localStorage.getItem(agreementKey)
    )
      return
    localStorage.setItem(agreementKey, 'true')
    recordCollection(
      'consent',
      'device',
      !!localStorage.getItem('study_cookie_consent_v1'),
    )
    toast.add({
      id: 'agreement-notice',
      title: '用户协议与隐私政策',
      duration: 0,
      description: h('span', {}, [
        '继续操作即代表你已阅读并同意',
        h(
          RouterLink,
          {
            to: '/privacy',
            class: 'text-primary underline',
            onClick: () => toast.remove('agreement-notice'),
          },
          () => '《用户协议与隐私政策》',
        ),
        '。若您不同意，可',
        h(
          RouterLink,
          {
            to: { path: '/advanced', hash: '#privacy-consent' },
            class: 'text-primary underline',
            onClick: () => {
              toast.remove('agreement-notice')
              withdrawalOpen.value = true
            },
          },
          () => '撤回用户协议与隐私政策同意',
        ),
        '。',
      ]),
    })
  },
  { immediate: true },
)
async function withdraw() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    await user.withdrawConsent()
    resetConsent()
    toast.remove('agreement-notice')
    withdrawalOpen.value = false
    await router.replace('/privacy')
    useNotifyStore().addMessage(
      'success',
      '已撤回同意，平台账号及当前账号的本机数据已删除',
    )
    location.reload()
  } catch {
    error.value = '删除未完成，请检查登录状态和网络后重试。自动同步已暂停。'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <UModal
    :open="!cookieAccepted"
    :dismissible="false"
    :close="false"
    title="Cookies 使用提示"
    :ui="{
      overlay: 'z-[300] bg-neutral-600/50',
      content:
        'z-[301] top-auto bottom-[max(0.75rem,env(safe-area-inset-bottom))] translate-y-0 w-[calc(100vw-1.5rem)] max-w-4xl max-h-[80dvh] sm:max-h-[80dvh] overflow-y-auto rounded-[10px] bg-(--color-surface-0) ring-0 shadow-(--box-shadow-diverge)',
    }"
  >
    <template #content>
      <aside
        class="flex flex-col gap-3 rounded-[10px] border border-(--border-color-base) p-4 text-base leading-relaxed text-(--color-base) sm:flex-row sm:items-center"
      >
        <p class="flex items-start gap-3">
          <UIcon
            name="i-lucide-cookie"
            class="size-8 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span class="min-w-0"
            >为了让您的浏览体验更加高效、方便和个性化，遵照<a
              href="https://www.cac.gov.cn/2025-12/29/c_1768735112911946.htm"
              target="_blank"
              rel="noopener noreferrer"
              class="text-primary underline"
              >《中华人民共和国网络安全法》</a
            >和<a
              href="https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=4568F276E0F8346EB0FBA097AA0CE05E"
              target="_blank"
              rel="noopener noreferrer"
              class="text-primary underline"
              >《信息安全技术个人信息安全规范》</a
            >，我们需要您允许本站使用Cookies。在某些情况下，Cookies是使网站正常运行的必要条件。</span
          >
        </p>
        <UButton
          color="primary"
          variant="solid"
          icon="i-lucide-check"
          class="shrink-0 self-end sm:self-center"
          @click="acceptCookies"
          >了解并同意</UButton
        >
      </aside>
    </template>
  </UModal>
  <UModal
    v-model:open="withdrawalOpen"
    :dismissible="!busy"
    :close="!busy"
    title="撤回用户协议与隐私政策同意"
    description="撤回同意后，你在平台的相关数据将被删除，请谨慎操作"
  >
    <template #body>
      <p class="text-sm text-(--color-base--subtle)">
        将删除当前账号的平台资料、学习记录和本浏览器内该账号的数据，并退出登录。游客仅删除本机学习数据。此操作无法恢复。磨磨号（Authing）账户需在其账户中心单独注销。
      </p>
      <p v-if="error" role="alert" class="mt-3 text-sm text-error">
        {{ error }}
      </p>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          :disabled="busy"
          @click="withdrawalOpen = false"
          >取消</UButton
        >
        <UButton color="error" variant="solid" :loading="busy" @click="withdraw"
          >同意并删除数据</UButton
        >
      </div>
    </template>
  </UModal>
</template>
