<script setup lang="ts">
import { computed, watch, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AnnotatedText from '@/components/question/AnnotatedText.vue'
import FontSizeControl from '@/components/question/FontSizeControl.vue'
import RecitationSubjectRow from '@/components/question/RecitationSubjectRow.vue'
import RecitationDirectory from '@/components/question/RecitationDirectory.vue'
import unitsData from '@/content/recitation.json'
import type { RecitationUnit } from '@/types/recitation'
import { getRecitationPlainText } from '@/utils/recitation-markdown'

const units = unitsData as RecitationUnit[]

const route = useRoute()
const router = useRouter()
const directoryOpen = ref(true)
const keyword = ref('')
const subject = ref('全部科目')
const subjects = ['全部科目', ...new Set(units.map((unit) => unit.subject))]
const filteredUnits = computed(() =>
  units.filter(
    (unit) =>
      (subject.value === '全部科目' || unit.subject === subject.value) &&
      `${unit.title} ${unit.subject} ${unit.entries.map((entry) => `${entry.title} ${getRecitationPlainText(entry.content, entry.markdown)}`).join(' ')}`.includes(
        keyword.value.trim(),
      ),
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
  if (id === selectedUnit.value?.id) {
    selectedEntry.value = entry
    return
  }
  return router.push({
    name: 'recitation',
    query: { unit: id, ...(entry > 0 ? { entry: String(entry) } : {}) },
  })
}
const back = () => router.push({ name: 'recitation' })
</script>

<template>
  <div class="page-container-slide overflow-y-auto text-(--color-base)">
    <div class="flex items-center justify-between">
      <div class="page-container-title">背诵区</div>
      <FontSizeControl />
    </div>
    <template v-if="!selectedUnit">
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
          class="w-56"
        />
        <UInput
          v-model="keyword"
          icon="i-lucide-search"
          placeholder="搜索知识点或内容"
          aria-label="搜索背诵内容"
          class="min-w-0 flex-1"
        />
      </div>
      <RecitationSubjectRow
        v-for="(group, index) in bookGroups"
        :key="group.name"
        :subject="group.name"
        :units="group.units"
        :index="index"
        @open="openUnit"
      />
      <p
        v-if="!filteredUnits.length"
        class="py-10 text-center text-sm text-(--color-base--subtle)"
      >
        没有匹配的背诵内容，请尝试其他关键词或科目。
      </p>
    </template>
    <template v-else>
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          icon="i-lucide-arrow-left"
          @click="back"
          >返回背诵目录</UButton
        >
        <UButton
          color="neutral"
          variant="ghost"
          :icon="
            directoryOpen
              ? 'i-lucide-panel-left-close'
              : 'i-lucide-panel-left-open'
          "
          :aria-expanded="directoryOpen"
          aria-controls="recitation-directory"
          @click="directoryOpen = !directoryOpen"
          >{{ directoryOpen ? '收起目录' : '展开目录' }}</UButton
        >
      </div>
      <div
        class="grid min-w-0 gap-5"
        :class="
          directoryOpen ? 'lg:grid-cols-[230px_minmax(0,1fr)]' : 'grid-cols-1'
        "
      >
        <aside
          v-show="directoryOpen"
          id="recitation-directory"
          class="min-w-0 space-y-3"
        >
          <p class="mb-3 text-sm font-semibold">{{ selectedUnit.subject }}</p>
          <RecitationDirectory
            :units="subjectUnits"
            :unit-id="selectedUnit.id"
            :entry="selectedEntry"
            class="max-h-56 overflow-y-auto lg:max-h-[calc(100dvh-16rem)]"
            @select="openUnit"
          />
        </aside>
        <section class="min-w-0">
          <p class="text-sm text-(--color-base--subtle)">
            {{ selectedUnit.subject }}
          </p>
          <h1 class="mb-4 mt-1 text-xl font-semibold">
            {{ selectedUnit.title }}
          </h1>
          <article
            v-if="selectedUnit.entries[selectedEntry]"
            class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-5"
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
              @click="selectedEntry--"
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
              @click="selectedEntry++"
              >下一条</UButton
            >
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
