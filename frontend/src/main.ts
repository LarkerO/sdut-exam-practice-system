import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { applyFonts } from '@/services/font-preferences'
import { installTypography } from '@/utils/typography'
import router from './router'
import VueTippy from 'vue-tippy'
import ui from '@nuxt/ui/vue-plugin'

import '@/assets/styles/tailwind.css'
import 'tippy.js/dist/tippy.css'
import 'tippy.js/themes/light.css'
import './assets/styles/main.scss'
import './assets/styles/tippy.scss'
import 'katex/dist/katex.min.css'
import './assets/styles/bank-markdown.scss'
import 'material-icons/iconfont/material-icons.css'

import { startConsentedAnalytics } from '@/services/privacy'
startConsentedAnalytics()

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(VueTippy, {
  directive: 'tippy',
  defaultProps: {
    zIndex: 160,
    placement: 'auto-end',
    allowHTML: true,
    theme: 'light',
  },
})
app.use(ui)

const stopTypography = installTypography()
app.onUnmount(stopTypography)
if (import.meta.hot) import.meta.hot.dispose(stopTypography)
app.mount('#app')
void applyFonts().catch(() => {})
