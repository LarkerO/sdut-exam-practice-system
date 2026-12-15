<script setup lang="ts">
import { clientBuildId } from '@/services/app-compatibility'
import {
  installed,
  canInstall,
  installApp,
  checkingUpdate,
  checkAppUpdate,
  needsAppUpdate,
  applyAppUpdate,
  preparingReload,
  offline,
  updateCheckMessage,
} from '@/services/pwa'
const commitId = __APP_COMMIT_ID__
</script>

<template>
  <section class="mb-6 space-y-3">
    <h2 class="font-semibold">应用安装与更新</h2>
    <p class="text-sm text-(--color-base--subtle)">
      {{
        installed
          ? '已安装，可从桌面或主屏幕打开。'
          : '可安装到桌面或主屏幕，直接打开学习。'
      }}
      当前支持缓存页面资源；取题、登录和云同步仍需联网。
    </p>
    <div class="flex flex-wrap gap-2">
      <UButton
        v-if="canInstall && !installed"
        color="primary"
        variant="solid"
        icon="i-lucide-download"
        @click="installApp"
        >安装应用</UButton
      >
      <UButton
        icon="i-lucide-refresh-cw"
        :loading="checkingUpdate"
        :disabled="offline || preparingReload"
        @click="checkAppUpdate(true)"
        >检查更新</UButton
      >
      <UButton
        v-if="needsAppUpdate"
        color="primary"
        variant="solid"
        :loading="preparingReload"
        @click="applyAppUpdate"
        >更新并刷新</UButton
      >
    </div>
    <p
      v-if="updateCheckMessage"
      role="status"
      class="text-xs text-(--color-base--subtle)"
    >
      {{ updateCheckMessage }}
    </p>
    <p
      v-if="!installed && !canInstall"
      class="text-xs text-(--color-base--subtle)"
    >
      iPhone / iPad：在 Safari
      分享菜单选择“添加到主屏幕”。其他浏览器可在菜单查找“安装应用”或“添加到主屏幕”；不支持安装时仍可正常使用网页。
    </p>
    <p class="break-all text-xs text-(--color-base--subtle)">
      当前构建：{{ clientBuildId }}
      <a
        v-if="commitId !== 'unknown'"
        :href="`https://github.com/LarkerO/sdut-exam-practice-system/commit/${commitId}`"
        :title="commitId"
        class="ml-2 text-primary"
        target="_blank"
        rel="noopener noreferrer"
      >{{ commitId.slice(0, 7) }}</a>
    </p>
  </section>
</template>
