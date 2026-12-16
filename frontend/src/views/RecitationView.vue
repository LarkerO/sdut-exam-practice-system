<script setup lang="ts">
import { computed, watch, ref, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AnnotatedText from '@/components/question/AnnotatedText.vue'
import FontSizeControl from '@/components/question/FontSizeControl.vue'
import RecitationSubjectRow from '@/components/question/RecitationSubjectRow.vue'
import RecitationDirectory from '@/components/question/RecitationDirectory.vue'
import RecitationResults from '@/components/question/RecitationResults.vue'
import unitsData from '@/content/recitation.json'
import type { RecitationUnit } from '@/types/recitation'

const units = unitsData as RecitationUnit[]

const route = useRoute()
const router = useRouter()
const narrow = window.matchMedia('(max-width: 767px)')
const directoryOpen = ref(!narrow.matches)
const reader = ref<HTMLElement>()
const directory = ref<HTMLElement>()
function resetDirectory() {
  directoryOpen.value = !narrow.matches
}
narrow.addEventListener('change', resetDirectory)
onUnmounted(() => narrow.removeEventListener('change', resetDirectory))
const keyword = ref('')
const subject = ref('全部科目')
const subjects = ['全部科目', ...new Set(units.map((unit) => unit.subject))]
const filteredUnits = computed(() =>
  units.filter(
    (unit) => subject.value === '全部科目' || unit.subject === subject.value,
  ),
)
const selectedUnit = computed(() =>
  units.find((unit) => unit.id === route.query.unit),
)
const selectedEntry = ref(0)
watch(
  [() => route.query.unit, () => route.query.entry],
  () => {
    const index = Number(route.query.entry || 0)
    selectedEntry.value =
      Number.isInteger(index) &&
      index >= 0 &&
      index < (selectedUnit.value?.entries.length || 0)
        ? index
        : 0
  },
  { immediate: true },
)
const subjectUnits = computed(() =>
  units.filter((unit) => unit.subject === selectedUnit.value?.subject),
)
const bookGroups = computed(() =>
  subjects
    .slice(1)
    .map((name) => ({
      name,
      units: filteredUnits.value.filter((unit) => unit.subject === name),
    }))
    .filter((group) => group.units.length),
)
function openUnit(id: string, entry = 0) {
  if (narrow.matches) directoryOpen.value = false
  const navigate = selectedUnit.value ? router.replace : router.push
  return navigate({
    name: 'recitation',
    query: { unit: id, ...(entry > 0 ? { entry: String(entry) } : {}) },
  })
}
watch([selectedUnit, selectedEntry], () => reader.value?.scrollTo(0, 0), {
  flush: 'post',
})
watch(
  [selectedUnit, selectedEntry, directoryOpen],
  () => {
    if (directoryOpen.value)
      directory.value
        ?.querySelector('[aria-selected="true"]')
        ?.scrollIntoView({ block: 'nearest' })
  },
  { flush: 'post' },
)
const back = () => router.push({ name: 'recitation' })
</script>

<template>
  <div
    class="page-container-slide text-(--color-base)"
    :class="selectedUnit ? 'overflow-hidden !p-0' : 'overflow-y-auto'"
  >
    <template v-if="!selectedUnit">
      <div class="page-container-title">背诵区</div>
      <p class="mb-5 text-sm text-(--color-base--subtle)">
        按科目和知识点复习，共 {{ units.length }} 个知识点、{{
          units.reduce((sum, unit) => sum + unit.entries.length, 0)
        }}
        条背诵内容。
      </p>
      <div class="mb-5 flex flex-wrap gap-3">
        <USelect
          v-model="subject"
          :items="subjects"
          aria-label="筛选科目"
          class="w-full sm:w-56"
        />
        <UInput
          v-model="keyword"
          icon="i-lucide-search"
          placeholder="搜索知识点或内容"
          aria-label="搜索背诵内容"
          class="w-full min-w-0 sm:flex-1"
        />
      </div>
      <RecitationResults
        v-if="keyword.trim()"
        :units="filteredUnits"
        :keyword="keyword.trim()"
        @open="openUnit"
      />
      <template v-else>
        <RecitationSubjectRow
          v-for="(group, index) in bookGroups"
          :key="group.name"
          :subject="group.name"
          :units="group.units"
          :index="index"
          @open="openUnit"
        />
      </template>
    </template>
    <template v-else>
      <div class="reader" :class="{ collapsed: !directoryOpen }">
        <aside
          class="flex min-h-0 flex-col overflow-hidden border-r border-(--border-color-base) p-2"
        >
          <div
            class="flex gap-1"
            :class="directoryOpen ? 'justify-between' : 'flex-col'"
          >
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-arrow-left"
              aria-label="返回背诵目录"
              title="返回背诵目录"
              @click="back"
            />
            <UButton
              color="neutral"
              variant="ghost"
              :icon="
                directoryOpen
                  ? 'i-lucide-panel-left-close'
                  : 'i-lucide-panel-left-open'
              "
              :aria-label="directoryOpen ? '收起目录' : '展开目录'"
              :title="directoryOpen ? '收起目录' : '展开目录'"
              :aria-expanded="directoryOpen"
              aria-controls="recitation-directory"
              @click="directoryOpen = !directoryOpen"
            />
          </div>
          <div
            id="recitation-directory"
            ref="directory"
            :inert="!directoryOpen"
            class="directory mt-3 flex min-h-0 flex-1 flex-col"
          >
            <p class="mb-3 px-2 text-sm font-semibold">
              {{ selectedUnit.subject }}
            </p>
            <RecitationDirectory
              :units="subjectUnits"
              :unit-id="selectedUnit.id"
              :entry="selectedEntry"
              class="min-h-0 flex-1 overflow-y-auto overscroll-contain"
              @select="openUnit"
            />
          </div>
        </aside>
        <section
          ref="reader"
          class="min-w-0 overflow-y-auto overscroll-contain p-3 md:p-5"
        >
          <div class="flex items-center justify-between gap-2">
            <p class="text-sm text-(--color-base--subtle)">
              {{ selectedUnit.subject }}
            </p>
            <FontSizeControl />
          </div>
          <h1 class="mb-4 mt-1 text-xl font-semibold">
            {{ selectedUnit.title }}
          </h1>
          <article
            v-if="selectedUnit.entries[selectedEntry]"
            :key="selectedUnit.id + ':' + selectedEntry"
            class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-3 md:p-5"
          >
            <h2 class="mb-4 text-lg font-semibold">
              {{ selectedUnit.entries[selectedEntry].title }}
            </h2>
            <AnnotatedText
              :entry="selectedUnit.id + ':' + selectedEntry"
              :text="selectedUnit.entries[selectedEntry].content"
              :markdown="selectedUnit.entries[selectedEntry].markdown"
            />
          </article>
          <div class="mt-4 flex items-center justify-between gap-2">
            <UButton
              color="neutral"
              variant="outline"
              icon="i-lucide-chevron-left"
              :disabled="selectedEntry === 0"
              @click="openUnit(selectedUnit.id, selectedEntry - 1)"
              >上一条</UButton
            >
            <span class="text-sm text-(--color-base--subtle)"
              >{{ selectedEntry + 1 }} / {{ selectedUnit.entries.length }}</span
            >
            <UButton
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-chevron-right"
              :disabled="selectedEntry === selectedUnit.entries.length - 1"
              @click="openUnit(selectedUnit.id, selectedEntry + 1)"
              >下一条</UButton
            >
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.reader {
  display: grid;
  height: 100%;
  grid-template-rows: minmax(0, 1fr);
  grid-template-columns: 16rem minmax(0, 1fr);
  transition: grid-template-columns 240ms ease;
}
.directory {
  width: calc(16rem - 1rem - 1px);
  transition:
    opacity 160ms ease,
    transform 240ms ease;
}
.reader.collapsed {
  grid-template-columns: 3.25rem minmax(0, 1fr);
}
.collapsed .directory {
  opacity: 0;
  transform: translateX(-1rem);
}
@media (max-width: 767px) {
  .reader {
    container-type: inline-size;
    grid-template-columns: 100% minmax(0, 1fr);
  }
  .directory {
    width: calc(100cqw - 1rem - 1px);
  }
  .reader:not(.collapsed) section {
    visibility: hidden;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .reader article {
    animation: entry-in 200ms ease-out;
  }
}
@keyframes entry-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .reader,
  .directory {
    transition: none;
  }
}
</style>
