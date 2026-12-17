<script lang="ts" setup>
import StudyEmpty from './StudyEmpty.vue'
import { ref, watch, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { debounce } from 'lodash'
import { useNotifyStore } from '@/stores/notify'

interface SearchResult {
  pid: string
  course: number
  type: number
  content_summary: string
}

const router = useRouter()
const notifyStore = useNotifyStore()
const courseItems = [
  { label: '通识基础', value: 1 },
  { label: '专业基础', value: 2 },
]
const typeItems = [
  { label: '单选题', value: 0 },
  { label: '多选题', value: 1 },
  { label: '判断题', value: 2 },
  { label: '填空题', value: 3 },
  { label: '主观题', value: 4 },
  { label: '阅读题', value: 8 },
  { label: 'Python 编程题', value: 10 },
  { label: 'MySQL 数据库题', value: 11 },
]
const getCourseLabel = (id: number) =>
  courseItems.find((item) => item.value === id)?.label ?? '未知'
const getTypeLabel = (id: number) =>
  typeItems.find((item) => item.value === id)?.label ?? `题型${id}`
const courses = ref<number[]>([])
const types = ref<number[]>([])
const searchField = ref<{ inputRef?: HTMLInputElement }>()
const keyword = ref('')
const isLoading = ref(false)
const searchResults = ref<SearchResult[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 10
const totalPages = computed(() => Math.ceil(total.value / pageSize))
let activeRequest: AbortController | undefined
let pasteVersion = 0

const debouncedSearch = debounce(() => searchQuestions(), 300)
function cancelSearch() {
  debouncedSearch.cancel()
  activeRequest?.abort()
  activeRequest = undefined
  isLoading.value = false
}

async function searchQuestions(targetPage = 1) {
  cancelSearch()
  const query = keyword.value.trim()
  if (!query) return
  const request = new AbortController()
  activeRequest = request
  isLoading.value = true
  try {
    const params = new URLSearchParams({
      keyword: query,
      course: courses.value.join(',') || '-1',
      type: types.value.join(',') || '-1',
      page: String(targetPage),
      page_size: String(pageSize),
    })
    const response = await fetch(`/api/question/search?${params}`, {
      signal: request.signal,
    })
    if (!response.ok) throw new Error()
    const data = await response.json()
    if (request.signal.aborted) return
    if (data.code !== 200 || !Array.isArray(data.data?.questions))
      throw new Error()
    searchResults.value = data.data.questions
    total.value = data.data.total
    page.value = targetPage
  } catch {
    if (request.signal.aborted) return
    notifyStore.addMessage('failed', '搜索失败，请检查网络或缩短关键词后重试')
    searchResults.value = []
    total.value = 0
  } finally {
    if (activeRequest === request) {
      isLoading.value = false
      activeRequest = undefined
    }
  }
}

watch(
  keyword,
  (value) => {
    pasteVersion++
    cancelSearch()
    searchResults.value = []
    total.value = 0
    page.value = 1
    if (value.trim()) {
      isLoading.value = true
      debouncedSearch()
    }
  },
  { flush: 'sync' },
)
watch([courses, types], () => searchQuestions(), { deep: true })

function clearKeyword() {
  pasteVersion++
  keyword.value = ''
  searchField.value?.inputRef?.focus()
}

async function pasteQuestion() {
  const version = ++pasteVersion
  try {
    const text = await navigator.clipboard.readText()
    if (version !== pasteVersion) return
    const query = text.trim().replace(/\s+/gu, ' ')
    if (!query) {
      notifyStore.addMessage('info', '剪贴板中没有文本')
      return
    }
    keyword.value = query
    void searchQuestions()
  } catch {
    if (version !== pasteVersion) return
    notifyStore.addMessage('info', '无法读取剪贴板，请在搜索框中手动粘贴')
    searchField.value?.inputRef?.focus()
  }
}

onUnmounted(() => {
  pasteVersion++
  cancelSearch()
})
</script>

<template>
  <div class="search-header">
    <div class="page-container-title">搜题</div>
    <div class="search-filters" role="group" aria-label="搜索筛选条件">
      <USelect
        v-model="courses"
        multiple
        :items="courseItems"
        placeholder="所有课程"
        aria-label="筛选课程"
      >
        {{
          courses.length > 1
            ? `已选 ${courses.length} 类课程`
            : courses.length
              ? getCourseLabel(courses[0])
              : '所有课程'
        }}
      </USelect>
      <USelect
        v-model="types"
        multiple
        :items="typeItems"
        placeholder="所有题型"
        aria-label="筛选题型"
      >
        {{
          types.length > 1
            ? `已选 ${types.length} 种题型`
            : types.length
              ? getTypeLabel(types[0])
              : '所有题型'
        }}
      </USelect>
    </div>
  </div>
  <div class="question-search-page">
    <div class="search-container">
      <div class="search-input-container">
        <UInput
          ref="searchField"
          v-model="keyword"
          variant="none"
          class="search-field"
          aria-label="搜索题目"
          placeholder="搜索题目，空格分隔多个关键词"
          @keydown.enter="!$event.isComposing && searchQuestions()"
        />
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-clipboard-paste"
          class="search-tool"
          aria-label="粘贴题干"
          title="粘贴题干"
          @click="pasteQuestion"
        />
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-trash-2"
          class="search-tool"
          aria-label="清空输入框"
          title="清空输入框"
          :disabled="!keyword"
          @click="clearKeyword"
        />
        <UButton
          icon="i-lucide-search"
          class="search-button"
          aria-label="搜索"
          @click="searchQuestions()"
        >
          <span>搜索</span>
        </UButton>
      </div>
    </div>

    <div class="search-results-container">
      <div class="search-loading" v-if="isLoading">
        <span>搜索中...</span>
      </div>

      <StudyEmpty v-else-if="!searchResults.length">
        <span>{{
          keyword.trim()
            ? '没有找到相关题目'
            : '输入多个关键词时，题目须同时包含所有关键词'
        }}</span>
      </StudyEmpty>

      <template v-else>
        <div class="results-info">
          <span>共找到 {{ total }} 条结果</span>
        </div>

        <div class="results-list">
          <div
            v-for="result in searchResults"
            :key="result.pid"
            class="result-item"
            @click="
              router.push({ name: 'viewQuestion', params: { pid: result.pid } })
            "
          >
            <div class="result-metadata">
              <span class="result-pid">{{ result.pid }}</span>
              <span class="result-course">{{
                getCourseLabel(result.course)
              }}</span>
              <span class="result-type">{{ getTypeLabel(result.type) }}</span>
            </div>
            <div
              class="result-content"
              v-if="result.content_summary !== ''"
              v-html="result.content_summary"
            ></div>
            <div class="result-content" v-else>暂无内容</div>
          </div>
        </div>

        <div class="pagination" v-if="totalPages > 1">
          <UButton
            color="neutral"
            variant="outline"
            :disabled="page <= 1"
            @click="searchQuestions(page - 1)"
            class="pagination-btn"
          >
            上一页
          </UButton>
          <span class="page-info">{{ page }} / {{ totalPages }}</span>
          <UButton
            color="neutral"
            variant="outline"
            :disabled="page >= totalPages"
            @click="searchQuestions(page + 1)"
            class="pagination-btn"
          >
            下一页
          </UButton>
        </div>
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.search-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  .page-container-title {
    margin: 0;
  }
}

.search-filters {
  display: flex;
  gap: 0.75rem;
  > :deep(button) {
    width: 9.5rem;
    min-width: 0;
    justify-content: space-between;
  }
}

.question-search-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 0.5rem 1.25rem 2rem;

  .search-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0 1rem;
    margin-bottom: 1rem;

    .search-input-container {
      width: 100%;
      max-width: 860px;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem;
      border: 1px solid var(--border-color-base--darker);
      border-radius: 9999px;
      background: var(--color-surface-0);
      box-shadow: 0 4px 18px hsla(var(--color-primary__h), 30%, 20%, 0.08);
      transition:
        border-color 180ms ease,
        box-shadow 180ms ease;

      &:focus-within {
        border-color: var(--color-primary);
        box-shadow:
          0 0 0 3px hsla(var(--color-primary__h), 55%, 48%, 0.14),
          0 6px 22px hsla(var(--color-primary__h), 30%, 20%, 0.1);
      }

      :deep(.search-field) {
        flex: 1;
        min-width: 0;
      }

      :deep(input) {
        width: 100%;
        min-height: 2.8rem;
        padding-inline: 1rem;
        font-size: 1.05rem;
      }

      .search-tool {
        flex: none;
        width: 2.5rem;
        height: 2.5rem;
        justify-content: center;
        border-radius: 50%;
      }

      .search-button {
        flex: 0 0 auto;
        min-height: 2.8rem;
        padding-inline: 1.25rem;
        border-radius: 9999px;
      }
    }
  }

  .search-results-container {
    overflow: hidden;
    min-height: 200px;

    .search-loading {
      padding: 4rem 1rem;
      text-align: center;
      color: var(--color-base--subtle);
      font-size: 16px;
    }

    .results-info {
      padding: 0.75rem 0.25rem;
      font-size: 14px;
      color: var(--color-base);
      border-bottom: 1px solid var(--border-color-base--darker);
    }

    .result-item {
      padding: 1rem 0.25rem;
      border-bottom: 1px solid var(--border-color-base--darker);
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background-color: var(--border-color-base);
      }

      &:last-child {
        border-bottom: none;
      }

      .result-metadata {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 10px;
        font-size: 0.8125rem;

        .result-pid {
          overflow-wrap: anywhere;
          color: var(--color-primary);
          font-weight: 600;
        }

        .result-course,
        .result-type {
          color: var(--color-base--subtle);
          font-size: 12px;
          border: 1px solid var(--border-color-base--darker);
          border-radius: 12px;
          padding: 2px 6px;
          margin-bottom: 0;
          background: transparent;
        }
      }

      .result-content {
        overflow-wrap: anywhere;
        font-size: 15px;
        line-height: 1.6;

        :deep(mark) {
          color: var(--color-base--emphasized);
          background-color: color-mix(
            in srgb,
            var(--color-primary) 22%,
            transparent
          );
          border-radius: 2px;
          padding: 0 2px;
          font-weight: 500;
        }
      }
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
      gap: 15px;
      border-top: 1px solid var(--border-color-base--darker);

      .page-info {
        font-size: 14px;
        color: var(--color-base);
      }
    }
  }
}

@media screen and (max-width: 700px) {
  .search-header {
    flex-direction: column;
    align-items: stretch;
    margin-bottom: 0;
  }
  .search-filters {
    gap: 0.5rem;
    > :deep(button) {
      flex: 1;
      width: 0;
    }
  }
  .question-search-page {
    padding-inline: 0;
    .search-container .search-input-container {
      gap: 0;
      :deep(input) {
        padding-inline: 0.5rem;
        font-size: 1rem;
      }
      .search-button {
        width: 2.8rem;
        padding: 0;
        justify-content: center;
        span:not([data-slot]) {
          display: none;
        }
      }
    }
  }
}
</style>
