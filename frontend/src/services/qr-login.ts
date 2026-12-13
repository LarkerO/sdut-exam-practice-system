import { get, post, type ApiEnvelope } from '@/api/api'
import { useAuthStore } from '@/stores/auth'
import { studyScope } from '@/idb/idb'

interface QrFailure {
  type: string
  message: string
}
export class QrLoginError extends Error {
  constructor(
    message: string,
    readonly reauthenticate = false,
  ) {
    super(message)
  }
}
export async function qrLoginRequest<T>(
  action: 'config' | 'scan' | 'confirm' | 'cancel',
  data?: { qrcode?: string; challenge?: string },
): Promise<T> {
  const auth = useAuthStore()
  const owner = studyScope()
  for (let attempt = 0; attempt < 2; attempt++) {
    const url = '/auth/qrcode/' + action
    const config = { headers: { 'X-Study-User': owner } }
    const response =
      action === 'config'
        ? await get<ApiEnvelope<T | QrFailure>>(url, undefined, config)
        : await post<ApiEnvelope<T | QrFailure>>(url, data || {}, config)
    if (owner !== studyScope())
      throw new QrLoginError('账号已切换，请重新打开扫码登录')
    if (response.data.code === 200) return response.data.data as T
    const failure = response.data.data as QrFailure
    if (
      attempt === 0 &&
      ['expiry_token', 'token_not_exist', 'lack_token'].includes(
        failure.type,
      ) &&
      auth.readRefreshToken()
    ) {
      await auth.refreshTokenAndRetry()
      continue
    }
    throw new QrLoginError(
      failure.message || '扫码登录暂不可用，请稍后重试',
      [
        'qrcode_reauthenticate',
        'expiry_token',
        'token_not_exist',
        'lack_token',
      ].includes(failure.type),
    )
  }
  throw new QrLoginError('登录已过期，请重新登录', true)
}
