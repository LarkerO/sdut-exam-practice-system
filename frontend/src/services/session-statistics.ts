import {
  computed,
  onBeforeUnmount,
  shallowRef,
  watchEffect,
  type Ref,
} from 'vue'
export interface SessionMetric {
  label: string
  value: number
  suffix?: string
  decimals?: number
}
interface SessionStatistics {
  owner: string
  metrics: SessionMetric[]
}
const current = shallowRef<SessionStatistics | null>(null)
export const sessionStatistics = computed(() => current.value)
export function useSessionStatistics(
  owner: string,
  metrics: Ref<SessionMetric[]>,
) {
  let published: SessionStatistics
  watchEffect(() => {
    published = { owner, metrics: metrics.value }
    current.value = published
  })
  onBeforeUnmount(() => {
    if (current.value === published) current.value = null
  })
}
