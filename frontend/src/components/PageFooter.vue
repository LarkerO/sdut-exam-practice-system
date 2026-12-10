<script lang="ts" setup>
import dayjs from 'dayjs'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useCardStore } from '@/stores/card'

const cardStore = useCardStore()
const footer = ref<HTMLElement>()
const compact = ref(false)
let observer: ResizeObserver | undefined
function measure() {
  if (!footer.value) return
  // Measure a non-wrapping copy so switching layouts cannot change the
  // measurement and cause a ResizeObserver loop near the breakpoint.
  const probe = footer.value.cloneNode(true) as HTMLElement
  probe.classList.add('compact')
  Object.assign(probe.style, {
    position: 'fixed',
    width: 'max-content',
    maxWidth: 'none',
    visibility: 'hidden',
    pointerEvents: 'none',
    top: '0',
  })
  probe.setAttribute('aria-hidden', 'true')
  probe.inert = true
  document.body.append(probe)
  const required = probe.getBoundingClientRect().width
  probe.remove()
  compact.value =
    window.innerWidth > 1080 && required <= footer.value.clientWidth
}
onMounted(() => {
  observer = new ResizeObserver(measure)
  if (footer.value) {
    observer.observe(footer.value)
    for (const child of footer.value.children) observer.observe(child)
  }
  document.fonts.ready.then(measure)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <footer
    ref="footer"
    class="page-footer"
    :class="{ 'focus-mode': cardStore.questionFocusMode, compact }"
    :inert="cardStore.questionFocusMode"
    :aria-hidden="cardStore.questionFocusMode"
  >
    <div class="page-footer-toggle"><slot /></div>
    <div class="page-footer-project">
      <div class="page-footer-project__link">
        <a href="https://beian.miit.gov.cn/" target="_blank">
          <img src="../assets/images/beian_miit.png" width="16" height="16" />
          桂ICP备2025072992号-1
        </a>
        <a href="https://beian.miit.gov.cn/" target="_blank">
          <img src="../assets/images/beian_mps.png" width="16" height="16" />
          桂公网安备45100002000510号
        </a>
      </div>
    </div>
    <div class="page-footer-copyright">
      ©
      {{ dayjs().year() > 2024 ? `2024 - ${dayjs().year()}` : 2024 }}
      BG7QVU. Built with Vue.js and NestJS. Licensed under the MIT License.
    </div>
  </footer>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/media_screen.scss' as screen;
@use '@/assets/styles/focus_mode.scss' as focus;

.page-footer {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  color: var(--color-base--subtle);
  font-size: 12px;
  transition: opacity 220ms ease;

  .page-footer-toggle {
    align-self: flex-start;
  }
  &.compact {
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    .page-footer-toggle {
      align-self: auto;
    }
    .page-footer-project {
      width: auto;
      border: 0;
      padding: 0;
      margin: 0;
    }
    .page-footer-copyright {
      white-space: nowrap;
    }
  }

  &.focus-mode {
    max-height: 0;
    opacity: 0;
    margin: 0;
    transform: translateY(12px);
    pointer-events: none;
  }

  @include screen.media-screen(mobile) {
    max-height: none;
    transition: focus.$focus-mode-transition-duration;

    &.focus-mode {
      max-height: 0;
      margin: 0;
    }
  }

  .page-footer-copyright {
    text-align: right;
  }

  .page-footer-project {
    display: flex;
    justify-content: center;
    max-width: 100%;
    padding-bottom: 0.25rem;
    margin-bottom: 0.25rem;
    border-bottom: 1px solid var(--border-color-base);
  }

  .page-footer-project__link {
    display: flex;
    gap: calc(var(--gap-value) / 6);

    a {
      display: flex;
      align-items: center;
      gap: 3px;
      color: var(--color-base--subtle);
      text-decoration: none;
      padding: 2px 6px;
      border-radius: 8px;
      transition: var(--transition-hover);

      &:hover {
        background: var(--border-color-base);
      }

      &:active {
        transform: scale(0.98);
      }
    }

    img {
      width: 16px;
      height: 16px;
      border-radius: 50%;
    }
  }
}

@include screen.media-screen(mobile) {
  .page-footer {
    align-items: center;
    .page-footer-toggle {
      display: none;
    }
    .page-footer-copyright {
      text-align: center;
    }

    .page-footer-project {
      width: 100%;
      padding-bottom: 0.25rem;
    }

    .page-footer-project__name {
      margin: 10px;
    }

    .page-footer-project__link {
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.75px;
    }
  }
}
</style>
