<script setup lang="ts">
import { computed } from 'vue'
import type { SqlTable } from '@sdut/oj-contracts'

const props = defineProps<{
  table: SqlTable
  compareTo?: SqlTable
  truncated?: boolean
  caption?: string
}>()

const headerMismatch = computed(() => {
  if (!props.compareTo) return false
  const a = props.table.columns
  const b = props.compareTo.columns
  if (a.length !== b.length) return true
  return a.some((col, idx) => col !== b[idx])
})

function isColumnMismatch(index: number): boolean {
  if (!props.compareTo) return false
  return props.table.columns[index] !== props.compareTo.columns[index]
}

const compareRowCounts = computed(() => {
  if (!props.compareTo) return null
  const map = new Map<string, number>()
  for (const row of props.compareTo.rows) {
    const key = JSON.stringify(row)
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  return map
})

const rowStatus = computed(() => {
  if (!props.compareTo || headerMismatch.value || !compareRowCounts.value) {
    return props.table.rows.map(() => 'normal' as const)
  }
  const remaining = new Map(compareRowCounts.value)
  return props.table.rows.map((row) => {
    const key = JSON.stringify(row)
    const count = remaining.get(key) ?? 0
    if (count > 0) {
      remaining.set(key, count - 1)
      return 'normal' as const
    }
    return 'diff' as const
  })
})
</script>

<template>
  <div
    class="overflow-hidden rounded-[8px] border border-(--border-color-base) bg-(--color-surface-0)"
  >
    <div
      v-if="caption || truncated || headerMismatch"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-(--border-color-base) bg-(--color-surface-1) px-2.5 py-1 text-xs text-(--color-base--subtle)"
    >
      <span v-if="caption" class="font-medium text-(--color-base)">
        {{ caption }}
        <span class="ml-1 font-normal text-(--color-base--subtle)">
          ({{ table.rows.length }} 行)
        </span>
      </span>
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="headerMismatch" class="text-(--failed-color)">
          列名或列序与期望不一致
        </span>
        <span v-if="truncated" class="text-amber-600 dark:text-amber-400">
          输出较长，已截断展示
        </span>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table
        v-if="table.columns.length"
        class="w-full border-collapse text-left font-mono text-xs"
      >
        <thead>
          <tr class="border-b border-(--border-color-base) bg-(--color-surface-1)">
            <th
              v-for="(col, idx) in table.columns"
              :key="idx"
              class="whitespace-nowrap border-r border-(--border-color-base) px-2.5 py-1.5 font-semibold text-(--color-base--emphasized) last:border-r-0"
              :class="{
                'bg-red-500/12 text-(--failed-color)': isColumnMismatch(idx),
              }"
            >
              {{ col }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!table.rows.length">
            <td
              :colspan="table.columns.length"
              class="px-2.5 py-2 text-center font-sans text-(--color-base--subtle)"
            >
              空结果集（0 行）
            </td>
          </tr>
          <tr
            v-for="(row, rIdx) in table.rows"
            :key="rIdx"
            class="border-b border-(--border-color-base--lighter) last:border-b-0"
            :class="{
              'bg-red-500/8': rowStatus[rIdx] === 'diff',
            }"
          >
            <td
              v-for="(cell, cIdx) in row"
              :key="cIdx"
              class="max-w-[260px] truncate whitespace-nowrap border-r border-(--border-color-base--lighter) px-2.5 py-1 text-(--color-base) last:border-r-0"
              :title="cell === null ? 'NULL' : cell"
            >
              <span
                v-if="cell === null"
                class="rounded bg-(--color-surface-2) px-1 py-0.5 text-[11px] italic text-(--color-base--subtle)"
              >
                NULL
              </span>
              <span
                v-else-if="cell === ''"
                class="text-[11px] italic text-(--color-base--subtle)"
              >
                (空串)
              </span>
              <template v-else>{{ cell }}</template>
            </td>
          </tr>
        </tbody>
      </table>
      <div
        v-else
        class="px-3 py-2.5 text-center text-xs text-(--color-base--subtle)"
      >
        无结果列
      </div>
    </div>
  </div>
</template>
