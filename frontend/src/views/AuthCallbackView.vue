<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const error = ref('')
const embedded = window.self !== window.top
function redirectLogin() {
  window.parent.postMessage({ type: 'sdut-auth-redirect' }, location.origin)
}
onMounted(async () => {
  if (route.query.error) {
    const messages: Record<string, string> = {
      configuration: '磨磨号配置有误，请检查本站前端地址和 Authing 应用配置。',
      provider_unavailable: '暂时无法连接磨磨号服务，请稍后重试。',
      session_store_unavailable:
        '本站登录状态存储暂不可用，请检查 Redis 服务后重新登录。',
      callback_processing:
        '本站处理认证回调时发生异常，请检查后端服务后重新登录。',
      invalid_callback: '登录回调不完整或认证已取消，请从本站重新登录。',
      callback_missing_code:
        'Authing 回调未携带授权码。请检查应用的授权类型为 authorization_code、返回类型为 code，响应模式为 query。',
      callback_missing_state:
        'Authing 回调未携带 state，本次登录无法安全确认。请从本站发起登录，检查中间跳转是否丢失参数。',
      authorization_denied:
        'Authing 拒绝了本次授权，请检查当前用户是否有该应用的访问权限。',
      authorization_invalid_request:
        'Authing 返回 invalid_request，授权请求未通过校验，请检查应用的授权配置。',
      authorization_invalid_scope:
        'Authing 返回 invalid_scope，请检查该应用是否允许 openid 和 profile。',
      authorization_client_denied:
        'Authing 返回 unauthorized_client，请检查应用是否启用授权码模式及当前用户的访问权限。',
      authorization_response_type:
        'Authing 不支持当前返回类型，请在应用中启用 code。',
      authorization_login_required: 'Authing 要求重新认证，请再次前往磨磨号。',
      authorization_consent_required:
        'Authing 要求用户同意授权，请检查应用的授权同意设置。',
      authorization_interaction_required:
        'Authing 要求完成额外验证，请在磨磨号页面完成认证。',
      authorization_failed:
        'Authing 返回了授权错误，本站尚未收到有效授权码。请检查磨磨号应用配置。',
      state_expired:
        '本次登录已过期或已处理，请从本站重新登录，不要刷新旧回调链接。',
      browser_mismatch:
        '无法确认本次登录。请允许本站使用 Cookie，关闭其他登录页面后重试。',
      token_exchange:
        '登录授权码换取失败，请检查 Authing 的换码认证方式、应用配置和回调白名单。',
      id_token_invalid:
        '身份凭证校验失败，请检查 Authing 应用的 Issuer、签名算法和应用配置。',
      account_failed:
        '身份认证已通过，但本站学习档案建立失败，请检查数据库迁移和注册开关。',
      session_failed: '本站登录会话建立失败，请检查数据库和 Redis 服务。',
    }
    error.value =
      messages[String(route.query.error)] || '登录未完成或已过期，请重新登录。'
    return
  }
  if (embedded) {
    window.parent.postMessage({ type: 'sdut-auth-ready' }, location.origin)
    return
  }
  try {
    await auth.finishLogin()
    const target =
      typeof route.query.return_to === 'string' ? route.query.return_to : '/'
    await router.replace(
      target.startsWith('/') &&
        !target.startsWith('//') &&
        !target.includes('\\') &&
        !target.startsWith('/auth/')
        ? target
        : '/',
    )
  } catch {
    error.value = '登录未完成，请重试。浏览器中的访客记录仍会保留。'
  }
})
</script>
<template>
  <div
    v-if="embedded"
    class="flex h-full flex-col items-center justify-center gap-4 p-6 text-center text-sm text-(--color-base--subtle)"
    role="status"
  >
    {{ error || '正在完成登录并同步学习记录…' }}
    <UButton v-if="error" @click="redirectLogin">在当前页面重新登录</UButton>
  </div>
  <div v-else class="page-container-slide space-y-5 text-(--color-base)">
    <div class="page-container-title">账号登录</div>
    <p role="status" class="text-sm text-(--color-base--subtle)">
      {{ error || '正在完成登录并同步学习记录…' }}
    </p>
    <div v-if="error" class="flex flex-wrap gap-3">
      <UButton color="primary" variant="solid" @click="auth.startLogin()"
        >重新登录</UButton
      >
      <UButton to="/" color="neutral" variant="outline">返回引导页</UButton>
    </div>
  </div>
</template>
