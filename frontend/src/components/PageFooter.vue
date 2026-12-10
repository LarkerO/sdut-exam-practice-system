<script lang="ts" setup>
import dayjs from 'dayjs'
</script>

<template>
  <footer class="page-footer">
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
.page-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 4px 8px;
  color: var(--color-base--subtle);
  font-size: 12px;
  line-height: 1.5;

  .page-footer-copyright {
    text-align: right;
  }

  .page-footer-project {
    display: flex;
    justify-content: center;
    max-width: 100%;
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
    justify-content: center;
    align-items: center;
    .page-footer-copyright {
      flex: 0 1 100%;
      min-width: 0;
      width: 100%;
      text-align: center;
      overflow-wrap: anywhere;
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
