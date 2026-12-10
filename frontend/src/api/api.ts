// src/api/api.ts

import axios from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/auth'
import {
  clientProtocol,
  incompatibleClient,
  requireCompatibleClient,
} from '@/services/app-compatibility'

// 定义请求参数的类型
interface Params {
  [key: string]: any
}

// 定义请求数据的类型
interface Data {
  [key: string]: any
}

// 定义 Axios 配置类型
interface AxiosConfig {
  responseType?: 'blob'
  timeout?: number
  signal?: AbortSignal
  headers?: { [key: string]: string }
  params?: Params
}

// 创建 Axios 实例
const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  requireCompatibleClient()
  config.headers['X-App-Protocol'] = String(clientProtocol)
  const token = localStorage.getItem('token')
  if (token && !config.url?.startsWith('/auth/refresh'))
    config.headers.Authorization = `Bearer ${token}`
  return config
})
apiClient.interceptors.response.use(
  async (response) => {
    const config = response.config as InternalAxiosRequestConfig & {
      retryAuth?: boolean
    }
    if (response.data?.code >= 400 && !config.url?.startsWith('/auth/')) {
      const type = response.data.data?.type
      if (
        ['expiry_token', 'token_not_exist', 'lack_token'].includes(type) &&
        !config.retryAuth &&
        localStorage.getItem('refresh_token')
      ) {
        config.retryAuth = true
        await useAuthStore().refreshTokenAndRetry(
          config.headers.Authorization?.toString().replace(/^Bearer /, ''),
        )
        config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`
        return apiClient.request(config)
      }
      if (
        ['expiry_token', 'token_not_exist', 'lack_token'].includes(type) &&
        config.headers.Authorization ===
          `Bearer ${localStorage.getItem('token')}`
      )
        useAuthStore().clearSession()
      throw new Error('请求未完成，请稍后重试')
    }
    return response
  },
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 426 &&
      error.response.data?.data?.type === 'client_upgrade_required'
    )
      incompatibleClient.value = true
    return Promise.reject(error)
  },
)

export interface ApiEnvelope<T> {
  code: number
  data: T
}

// 定义泛型类型的 API 响应
type ApiResponse<T> = Promise<AxiosResponse<T>>

/**
 * 发送 GET 请求
 * @param url - 请求的 URL
 * @param params - 查询参数
 * @param config - 可选的自定义配置
 * @returns 服务器响应的 Promise 对象
 */
export const get = <T>(
  url: string,
  params?: Params,
  config?: AxiosConfig,
): ApiResponse<T> => {
  return apiClient.get<T>(url, { params, ...config })
}

/**
 * 发送 POST 请求
 * @param url - 请求的 URL
 * @param data - 请求体数据
 * @param config - 可选的自定义配置
 * @returns 服务器响应的 Promise 对象
 */
export const post = <T>(
  url: string,
  data: Data,
  config?: AxiosConfig,
): ApiResponse<T> => {
  return apiClient.post<T>(url, data, config)
}

/**
 * 发送 PUT 请求
 * @param url - 请求的 URL
 * @param data - 请求体数据
 * @param config - 可选的自定义配置
 * @returns 服务器响应的 Promise 对象
 */
export const put = <T>(
  url: string,
  data: Data,
  config?: AxiosConfig,
): ApiResponse<T> => {
  return apiClient.put<T>(url, data, config)
}

/**
 * 发送 DELETE 请求
 * @param url - 请求的 URL
 * @param params - 查询参数
 * @param config - 可选的自定义配置
 * @returns 服务器响应的 Promise 对象
 */
export const del = <T>(
  url: string,
  params?: Params,
  config?: AxiosConfig,
): ApiResponse<T> => {
  return apiClient.delete<T>(url, { params, ...config })
}
