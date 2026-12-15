/// <reference types="vite/client" />

declare const __APP_BUILT_AT__: string
declare const __APP_BUILD_ID__: string
declare const __APP_COMMIT_ID__: string

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '*.md' {
  import { Component } from 'vue'
  const component: Component
  export default component
}
