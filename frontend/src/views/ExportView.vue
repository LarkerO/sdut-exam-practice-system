<script lang="ts" setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { get, type ApiEnvelope } from '@/api/api'
import { useNotifyStore } from '@/stores/notify'
import { printQuestions, type PrintQuestion } from '@/services/question-print'
import { useQuestionStore } from '@/stores/question'
import { useRouter } from 'vue-router'
const router = useRouter()

interface ExportConfig {
  courses: { id: number; name: string }[]
  subjects: { courseId: number; id: number; name: string }[]
  availability: {
    courseId: number
    subjectId: number
    type: number
    hasImage: boolean
    count: number
  }[]
}
const notifyStore = useNotifyStore()
const questionStore = useQuestionStore()
const defaults = () => ({
  count: 0,
  course: 1,
  subject: undefined as number | undefined,
  includeImage: false,
  questionType: -1,
  includeAnswers: true,
  includeExplanations: false,
})
const exportSettings = ref(defaults())
const config = ref<ExportConfig>({
  courses: [],
  subjects: [],
  availability: [],
})
const loadingConfig = ref(false)
const exporting = ref(false)
const isLoading = computed(() => loadingConfig.value || exporting.value)
const courseItems = computed(() =>
  config.value.courses.map((course) => ({
    label: course.name,
    value: course.id,
  })),
)
const subjectItems = computed(() =>
  config.value.subjects
    .filter((subject) => subject.courseId === exportSettings.value.course)
    .map((subject) => ({ label: subject.name, value: subject.id })),
)
const matchingRows = computed(() =>
  config.value.availability.filter(
    (row) =>
      row.courseId === exportSettings.value.course &&
      row.subjectId === exportSettings.value.subject &&
      (exportSettings.value.includeImage || !row.hasImage),
  ),
)
const questionTypeItems = computed(() => [
  { label: '所有题型', value: -1 },
  ...[...new Set(matchingRows.value.map((row) => row.type))]
    .sort((a, b) => a - b)
    .map((type) => ({
      label: questionStore.renderQuestionType(type) || '其他题型',
      value: type,
    })),
])
const maxCount = computed(() =>
  matchingRows.value
    .filter(
      (row) =>
        exportSettings.value.questionType === -1 ||
        row.type === exportSettings.value.questionType,
    )
    .reduce((sum, row) => sum + row.count, 0),
)
const validCount = computed(
  () =>
    !!exportSettings.value.subject &&
    Number.isInteger(Number(exportSettings.value.count)) &&
    Number(exportSettings.value.count) > 0 &&
    Number(exportSettings.value.count) <= maxCount.value,
)
let disposed = false
let download: AbortController | undefined
let configRequest: AbortController | undefined

async function getExportConfig() {
  loadingConfig.value = true
  configRequest = new AbortController()
  try {
    const response = await get<ApiEnvelope<ExportConfig>>(
      '/export/config',
      undefined,
      { signal: configRequest.signal },
    )
    if (disposed) return
    config.value = response.data.data
    if (
      !courseItems.value.some(
        (item) => item.value === exportSettings.value.course,
      )
    )
      exportSettings.value.course = courseItems.value[0]?.value || 1
  } catch {
    if (!disposed)
      notifyStore.addMessage('failed', '获取导出配置失败，请稍后再试')
  } finally {
    if (!disposed) loadingConfig.value = false
  }
}
async function exportQuestions() {
  if (isLoading.value || !validCount.value) return
  exporting.value = true
  download?.abort()
  download = new AbortController()
  try {
    const settings = {
      ...exportSettings.value,
      format: 'print',
      count: Number(exportSettings.value.count),
    }
    const title =
      subjectItems.value.find((item) => item.value === settings.subject)
        ?.label || '科目'
    const response = await get<ApiEnvelope<PrintQuestion[]>>(
      '/export/questions',
      settings,
      {
        timeout: 300000,
        signal: download.signal,
      },
    )
    if (disposed) return
    const studyUrl = (name: 'practice' | 'view') =>
      new URL(
        router.resolve({
          name,
          query: {
            course: settings.course,
            subject: settings.subject,
            type: settings.questionType,
          },
        }).href,
        location.origin,
      ).href
    await printQuestions(
      response.data.data,
      {
        ...settings,
        practiceUrl: studyUrl('practice'),
        viewUrl: studyUrl('view'),
        title: title + ' · 练习题',
        typeLabel: questionStore.renderQuestionType,
      },
      download.signal,
    )
  } catch {
    if (!disposed)
      notifyStore.addMessage(
        'failed',
        '导出失败或超时，请刷新题库数量或减少题量后重试',
      )
  } finally {
    if (!disposed) exporting.value = false
  }
}
function resetForm() {
  exportSettings.value = {
    ...defaults(),
    course: courseItems.value[0]?.value || 1,
  }
}
watch(
  () => exportSettings.value.course,
  () => {
    exportSettings.value.subject = undefined
  },
)
watch(questionTypeItems, (items) => {
  if (!items.some((item) => item.value === exportSettings.value.questionType))
    exportSettings.value.questionType = -1
})
// Two different filters may have the same maximum.
watch(
  [
    () => exportSettings.value.subject,
    () => exportSettings.value.questionType,
    () => exportSettings.value.includeImage,
    maxCount,
  ],
  () => {
    exportSettings.value.count = maxCount.value
  },
)
onMounted(getExportConfig)
onBeforeUnmount(() => {
  disposed = true
  download?.abort()
  configRequest?.abort()
})
</script>

<template>
  <div class="page-export" :class="{ loading: isLoading }">
    <div class="page-container-title flex items-center gap-2">
      导出题目 <UBadge color="neutral" variant="soft" size="sm">Beta</UBadge>
    </div>
    <p class="mb-3 text-xs text-(--color-base--subtle)">
      注：Python 编程题与 MySQL 数据库题暂不支持纸质导出，请前往刷题页在线练习。
    </p>

    <div
      v-if="!loadingConfig && !config.courses.length"
      class="mb-4 text-sm text-(--color-base--subtle)"
    >
      暂无可用导出配置。<UButton
        color="neutral"
        variant="ghost"
        @click="getExportConfig"
        >重新加载</UButton
      >
    </div>
    <div class="export-view-form">
      <div class="export-view-section">
        <div class="export-view-field">
          <label for="course">课程类型</label>
          <div class="export-view-input-wrapper">
            <USelect
              id="course"
              v-model="exportSettings.course"
              :items="courseItems"
              class="export-view-select w-full"
            />
          </div>
        </div>

        <div class="export-view-field">
          <label for="subject">科目</label>
          <div class="export-view-input-wrapper">
            <USelect
              id="subject"
              placeholder="请选择科目"
              v-model="exportSettings.subject"
              :items="subjectItems"
              class="export-view-select w-full"
            />
          </div>
        </div>

        <div class="export-view-field">
          <label for="questionType">题目类型</label>
          <div class="export-view-input-wrapper">
            <USelect
              id="questionType"
              v-model="exportSettings.questionType"
              :items="questionTypeItems"
              class="export-view-select w-full"
            />
          </div>
        </div>

        <div class="export-view-field">
          <label for="includeImage">包含图片</label>
          <div class="export-view-input-wrapper">
            <UCheckbox
              id="includeImage"
              v-model="exportSettings.includeImage"
              label="包含带图片的题目"
              class="export-view-checkbox"
            />
            <div class="export-view-input-hint">
              不勾选时仅导出题干、选项及阅读子题均不含图片的题目。
            </div>
          </div>
        </div>
        <div class="export-view-field">
          <label for="count">题目数量</label>
          <div class="export-view-input-wrapper">
            <UInput
              type="number"
              id="count"
              v-model="exportSettings.count"
              min="1"
              :max="maxCount"
              :disabled="!maxCount || isLoading"
              class="export-view-input w-full"
            />
            <div class="export-view-input-hint" aria-live="polite">
              {{
                exportSettings.subject
                  ? `当前筛选最多可导出 ${maxCount} 题`
                  : '请先选择科目'
              }}
            </div>
          </div>
        </div>

        <div class="export-view-field">
          <label>打印内容</label>
          <div class="export-view-input-wrapper space-y-3">
            <UCheckbox
              v-model="exportSettings.includeAnswers"
              label="包含对应答案"
            />
            <UCheckbox
              v-model="exportSettings.includeExplanations"
              label="包含对应解析、方法与参考解答"
            />
            <div class="export-view-input-hint">
              答案和解析在题目结束后另起一页，未收录的解析会跳过。
              使用当前字体和 A4 双栏排版。请在打印窗口选择“另存为
              PDF”，关闭浏览器自带的页眉和页脚。
            </div>
          </div>
        </div>
      </div>

      <div class="export-view-actions">
        <UButton
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="outline"
          @click="resetForm"
          :disabled="isLoading"
          class="export-view-button export-view-button-secondary"
        >
          重置
        </UButton>

        <UButton
          icon="i-lucide-printer"
          @click="exportQuestions"
          class="export-view-button export-view-button-primary"
          :disabled="isLoading || !validCount"
        >
          导出 PDF
        </UButton>
      </div>
    </div>

    <div
      class="export-view-loading"
      v-if="isLoading"
      role="status"
      aria-live="polite"
    >
      <span class="material-icons">autorenew</span>
      <div class="export-view-loading-text">
        {{ exporting ? '正在排版，请稍候…' : '正在加载题库配置…' }}
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page-export {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  height: 100%;
  position: relative;
  overflow-y: auto;

  @keyframes loading {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  &.loading {
    pointer-events: none;

    .page-container-title,
    .export-view-form {
      opacity: 0.5;
      filter: grayscale(1);
    }
  }

  .export-view-form {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    margin: 0 1rem;

    .export-view-section {
      .export-view-field {
        display: flex;
        align-items: baseline;
        margin-bottom: 1.25rem;

        label {
          flex: 0 0 80px;
          font-weight: 500;
        }

        .export-view-input-wrapper {
          flex: 1;
          min-width: 0;

          .export-view-input,
          .export-view-select {
            width: 100%;
            max-width: none;
          }

          .export-view-input {
            min-width: 0;
          }

          .export-view-checkbox-wrapper {
            display: flex;
            align-items: center;

            .export-view-checkbox {
              margin-right: 0.5rem;
            }
          }

          .export-view-input-hint {
            width: 100%;
            font-size: 12px;
            color: var(--color-surface-4);
            margin-top: 0.25rem;
          }
        }
      }
    }

    .export-view-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 1rem;

      .export-view-button {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 8px 16px;
        border-radius: 8px;
        border: none;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: 150ms ease;

        .material-icons {
          font-size: 18px;
        }

        &:active {
          transform: scale(0.98);
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        &.export-view-button-primary {
          color: var(--color-surface-0);
          background-color: var(--color-primary);

          &:hover:not(:disabled) {
            background-color: var(--color-base--subtle);
          }
        }

        &.export-view-button-secondary {
          color: var(--color-base--emphasized);
          background-color: var(--color-surface-2);

          &:hover {
            background-color: var(--color-surface-3);
          }
        }
      }
    }
  }

  .export-view-loading {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: var(--background-color-overlay--lighter);
    backdrop-filter: blur(3px);
    z-index: 10;

    .material-icons {
      font-size: 48px;
      animation: loading 1s ease-in-out infinite;
      color: var(--color-primary);
      margin-bottom: 1rem;
    }

    .export-view-loading-text {
      font-weight: 500;
    }
  }
}
</style>
