import { fileURLToPath, URL } from 'node:url'
import { createRequire } from 'node:module'
import process from 'node:process'
import { execFileSync } from 'node:child_process'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import Markdown from 'vite-plugin-md'
import tailwindcss from '@tailwindcss/vite'
import ui from '@nuxt/ui/vite'
import inject from '@rollup/plugin-inject'
import stdLibBrowser from 'node-stdlib-browser'
import { VitePWA } from 'vite-plugin-pwa'

const require = createRequire(import.meta.url)
const esbuildShim = require.resolve('node-stdlib-browser/helpers/esbuild/shim')

const ensureNodeProcess = () => {
  if (
    globalThis.process == null ||
    typeof globalThis.process.cwd !== 'function'
  ) {
    globalThis.process = process
  }
}

ensureNodeProcess()

function readCommitId() {
  const supplied = [
    'APP_COMMIT_ID',
    'VITE_APP_COMMIT_ID',
    'GITHUB_SHA',
    'CI_COMMIT_SHA',
    'CF_PAGES_COMMIT_SHA',
    'VERCEL_GIT_COMMIT_SHA',
    'COMMIT_REF',
    'GIT_COMMIT',
    'SOURCE_COMMIT',
    'CODEBUILD_RESOLVED_SOURCE_VERSION',
  ]
    .map((key) => process.env[key]?.trim())
    .find((id) => id && /^[0-9a-f]{7,40}$/i.test(id))
  if (supplied) return supplied
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: fileURLToPath(new URL('..', import.meta.url)),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return 'unknown'
  }
}
export default defineConfig({
  define: {
    __APP_COMMIT_ID__: JSON.stringify(readCommitId()),
    __APP_BUILT_AT__: JSON.stringify(
      new Date(Date.now() + 8 * 3600_000)
        .toISOString()
        .slice(0, 16)
        .replace('T', ' '),
    ),
    __APP_BUILD_ID__: JSON.stringify(
      process.env.APP_BUILD_ID || new Date().toISOString(),
    ),
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        // Keep the browser origin for OIDC redirect URI and cookie routing.
        changeOrigin: false,
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
  },
  plugins: [
    VitePWA({
      registerType: 'prompt',
      // Native registration coordinates reloads separately in each window.
      injectRegister: false,
      includeAssets: ['pwa/*.png'],
      manifest: {
        id: '/',
        name: '沙梨期末磨磨刷题系统',
        short_name: '沙梨刷题',
        description: '沙梨期末复习与刷题工具',
        lang: 'zh-CN',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#f8f9fa',
        theme_color: '#378fbf',
        icons: [
          {
            src: '/pwa/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,ico}'],
        // Font binaries remain lazy. Their generated CSS modules are small.
        globIgnores: ['**/font-licenses/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        skipWaiting: false,
        clientsClaim: false,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api(?:\/|$)/i, /^\/auth(?:\/|$)/i],
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) =>
              url.origin === self.location.origin &&
              url.pathname.startsWith('/assets/') &&
              request.destination === 'font',
            handler: 'CacheFirst',
            options: {
              cacheName: 'study-fonts-v1',
              cacheableResponse: { statuses: [200] },
              expiration: {
                maxEntries: 48,
                maxAgeSeconds: 30 * 86400,
                purgeOnQuotaError: true,
              },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
    {
      name: 'ensure-node-process',
      configResolved() {
        ensureNodeProcess()
      },
      buildStart() {
        ensureNodeProcess()
      },
    },
    vue({
      include: [/\.vue$/, /\.md$/],
    }),
    Markdown(),
    vueJsx(),
    ui({
      prose: true,
      theme: {
        colors: [
          'primary',
          'secondary',
          'info',
          'success',
          'warning',
          'error',
          'neutral',
        ],
      },
      ui: {
        colors: {
          primary: 'primary',
          secondary: 'primary',
          info: 'primary',
          neutral: 'slate',
        },
        button: {
          slots: {
            base: 'rounded-lg transition-[color,background-color,border-color,transform] duration-150 active:scale-95',
          },
          defaultVariants: {
            color: 'neutral',
            variant: 'outline',
            size: 'xl',
          },
        },
        input: {
          slots: {
            base: 'rounded-lg bg-transparent text-highlighted transition-colors',
          },
          defaultVariants: {
            color: 'neutral',
            variant: 'outline',
            size: 'xl',
          },
        },
        select: {
          slots: {
            base: 'rounded-lg bg-transparent text-highlighted transition-colors',
          },
          defaultVariants: {
            color: 'neutral',
            variant: 'outline',
            size: 'xl',
          },
        },
        textarea: {
          slots: {
            base: 'rounded-lg bg-transparent text-highlighted transition-colors',
          },
          defaultVariants: {
            color: 'neutral',
            variant: 'outline',
            size: 'xl',
          },
        },
        formField: {
          defaultVariants: { size: 'xl' },
          slots: { description: 'text-sm leading-relaxed' },
        },
        radioGroup: {
          defaultVariants: { color: 'primary', size: 'xl' },
        },
        checkbox: {
          slots: { description: 'text-sm leading-relaxed' },
          defaultVariants: {
            color: 'primary',
            size: 'xl',
          },
        },
        switch: {
          slots: {
            label: 'text-default',
          },
          defaultVariants: {
            color: 'primary',
            size: 'xl',
          },
        },
        modal: {
          slots: {
            overlay: 'z-[200]',
            content: 'z-[201]',
          },
        },
      },
    }),
    tailwindcss(),
    {
      ...inject({
        global: [esbuildShim, 'global'],
        process: [esbuildShim, 'process'],
        Buffer: [esbuildShim, 'Buffer'],
      }),
      enforce: 'post',
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      ...stdLibBrowser,
    },
  },
  optimizeDeps: {
    include: ['buffer', 'process'],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
