import { shallowRef } from 'vue'

// Router resolves lazy route chunks before committing navigation. Expose that
// interval so the shell responds while the requested bundle is downloading.
export const pendingRoute = shallowRef<string | null>(null)
export const routeLoadError = shallowRef('')
