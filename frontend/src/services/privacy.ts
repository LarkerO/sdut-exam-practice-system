import { ref } from 'vue'
import Clarity from '@microsoft/clarity'

export const cookieConsentKey = 'study_cookie_consent_v1'
export const agreementKey = 'study_agreement_notice_v1'
export const cookieAccepted = ref(
  localStorage.getItem(cookieConsentKey) === 'true',
)
export const withdrawalOpen = ref(false)
let analyticsStarted = false
export function startConsentedAnalytics() {
  if (!import.meta.env.PROD || !cookieAccepted.value) return
  if (!analyticsStarted) {
    analyticsStarted = true
    Clarity.init('m61b0fjnza')
  }
  Clarity.consentV2({ ad_Storage: 'granted', analytics_Storage: 'granted' })
}
export function acceptCookies() {
  localStorage.setItem(cookieConsentKey, 'true')
  cookieAccepted.value = true
  startConsentedAnalytics()
}
export function resetConsent() {
  if (analyticsStarted)
    Clarity.consentV2({ ad_Storage: 'denied', analytics_Storage: 'denied' })
  localStorage.removeItem(cookieConsentKey)
  localStorage.removeItem(agreementKey)
  cookieAccepted.value = false
}
