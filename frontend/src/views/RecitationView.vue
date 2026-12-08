<script setup lang="ts">
import { computed, watch, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AnnotatedText from '@/components/question/AnnotatedText.vue'
import FontSizeControl from '@/components/question/FontSizeControl.vue'
import units from '@/content/recitation.json'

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
      `${unit.title} ${unit.subject} ${unit.entries.map((entry) => `${entry.title} ${entry.content}`).join(' ')}`.includes(
        keyword.value.trim(),
      ),
  ),
)
const selectedUnit = computed(() =>
  units.find((unit) => unit.id === route.query.unit),
)
const selectedEntry = ref(0)
watch(
  () => route.query.unit,
  () => {
    selectedEntry.value = 0
  },
)
const openUnit = (id: string) =>
  router.push({ name: 'recitation', query: { unit: id } })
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
          class="w-40"
        />
        <UInput
          v-model="keyword"
          icon="i-lucide-search"
          placeholder="搜索知识点或内容"
          aria-label="搜索背诵内容"
          class="min-w-0 flex-1"
        />
      </div>
      <div v-for="name in subjects.slice(1)" :key="name">
        <template v-if="filteredUnits.some((unit) => unit.subject === name)">
          <h2 class="mb-3 mt-6 text-base font-semibold">{{ name }}</h2>
          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            <UButton
              v-for="unit in filteredUnits.filter(
                (unit) => unit.subject === name,
              )"
              :key="unit.id"
              color="neutral"
              variant="outline"
              class="justify-between rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-4 text-left text-(--color-base)"
              trailing-icon="i-lucide-chevron-right"
              @click="openUnit(unit.id)"
            >
              <span class="min-w-0 whitespace-normal"
                >{{ unit.title
                }}<span
                  class="mt-1 block text-xs font-normal text-(--color-base--subtle)"
                  >{{ unit.entries.length }} 条背诵内容</span
                ></span
              >
            </UButton>
          </div>
        </template>
      </div>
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
          directoryOpen ? 'lg:grid-cols-[180px_minmax(0,1fr)]' : 'grid-cols-1'
        "
      >
        <aside
          v-show="directoryOpen"
          id="recitation-directory"
          class="min-w-0 space-y-3"
        >
          <USelect
            :model-value="selectedUnit.id"
            :items="
              units.map((unit) => ({
                label: `${unit.subject} · ${unit.title}`,
                value: unit.id,
              }))
            "
            aria-label="选择知识点"
            class="w-full lg:hidden"
            @update:model-value="openUnit"
          />
          <div class="hidden space-y-4 lg:block">
            <div v-for="name in subjects.slice(1)" :key="name">
              <div class="mb-1 text-sm font-semibold">{{ name }}</div>
              <UButton
                v-for="unit in units.filter((unit) => unit.subject === name)"
                :key="unit.id"
                color="neutral"
                :variant="unit.id === selectedUnit.id ? 'soft' : 'ghost'"
                class="w-full justify-start whitespace-normal text-left"
                @click="openUnit(unit.id)"
                >{{ unit.title }}</UButton
              >
            </div>
          </div>
        </aside>
        <section class="min-w-0">
          <p class="text-sm text-(--color-base--subtle)">
            {{ selectedUnit.subject }}
          </p>
          <h1 class="mb-4 mt-1 text-xl font-semibold">
            {{ selectedUnit.title }}
          </h1>
          <div class="mb-5 grid grid-cols-2 gap-2">
            <UButton
              v-for="(entry, index) in selectedUnit.entries"
              :key="entry.title"
              :color="selectedEntry === index ? 'primary' : 'neutral'"
              :variant="selectedEntry === index ? 'soft' : 'outline'"
              class="justify-start whitespace-normal text-left"
              :aria-pressed="selectedEntry === index"
              @click="selectedEntry = index"
              >{{ index + 1 }}. {{ entry.title }}</UButton
            >
          </div>
          <article
            class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-0) p-5"
          >
            <h2 class="mb-4 text-lg font-semibold">
              {{ selectedUnit.entries[selectedEntry].title }}
            </h2>
            <AnnotatedText
              :entry="selectedUnit.id + ':' + selectedEntry"
              :text="selectedUnit.entries[selectedEntry].content"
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
