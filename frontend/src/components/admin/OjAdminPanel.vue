<script setup lang="ts">
import { onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import type {
  EngineIssue,
  OjAdminAuditLog,
  OjAdminOverview,
  OjAdminSubmission,
} from '@sdut/oj-contracts'
import { get, post, type ApiEnvelope } from '@/api/api'
import { extractOjError } from '@/services/oj'
import { verdictMeta } from '@/components/question/oj/oj-meta'
import { useNotifyStore } from '@/stores/notify'

const notify = useNotifyStore()
const loading = ref(false)
const actionBusy = ref(false)
const overview = ref<OjAdminOverview | null>(null)
const submissions = ref<OjAdminSubmission[]>([])
const auditLogs = ref<OjAdminAuditLog[]>([])
const statusFilter = ref('')
const languageFilter = ref('')

const issueLabels: Record<EngineIssue, string> = {
  http: '执行接口 HTTP 异常',
  internal: '引擎内部错误',
  protocol: '执行响应异常',
  timeout: '引擎请求超时',
  connection: '引擎连接失败',
  sandbox: '沙箱启动异常',
  'process-limit': '进程资源不足',
  'no-space': '磁盘空间不足',
  memory: '内存分配失败',
  permission: '沙箱权限不足',
  claim: '领取任务失败',
  heartbeat: '续租失败',
  complete: '结果回传失败',
  fail: '失败状态回传异常',
}

const statusOptions = [
  { label: '全部状态', value: '' },
  { label: '排队中', value: 'pending' },
  { label: '判题中', value: 'running' },
  { label: '已完成', value: 'finished' },
  { label: '系统失败', value: 'failed' },
]

const languageOptions = [
  { label: '全部语言', value: '' },
  { label: 'MySQL', value: 'mysql' },
  { label: 'Python', value: 'python' },
]

function formatTime(iso: string | null): string {
  return iso ? dayjs(iso).format('MM-DD HH:mm:ss') : '—'
}

function actionLabel(action: string): string {
  switch (action) {
    case 'pause_submissions':
      return '暂停新提交'
    case 'resume_submissions':
      return '恢复新提交'
    case 'requeue_se':
      return '批量补判 SE'
    case 'requeue_submission':
      return '单条重判'
    default:
      return action
  }
}

async function loadSubmissions() {
  const params: Record<string, string> = {}
  if (statusFilter.value) params.status = statusFilter.value
  if (languageFilter.value) params.language = languageFilter.value
  const resp = await get<ApiEnvelope<OjAdminSubmission[]>>(
    '/oj/admin/submissions',
    params,
  )
  submissions.value = resp.data.data
}

async function loadAll() {
  loading.value = true
  try {
    const [ov, subs, logs] = await Promise.all([
      get<ApiEnvelope<OjAdminOverview>>('/oj/admin/overview'),
      get<ApiEnvelope<OjAdminSubmission[]>>('/oj/admin/submissions', {
        ...(statusFilter.value ? { status: statusFilter.value } : {}),
        ...(languageFilter.value ? { language: languageFilter.value } : {}),
      }),
      get<ApiEnvelope<OjAdminAuditLog[]>>('/oj/admin/audit-logs'),
    ])
    overview.value = ov.data.data
    submissions.value = subs.data.data
    auditLogs.value = logs.data.data
  } catch (cause) {
    notify.addMessage('failed', extractOjError(cause, '加载 OJ 运维数据失败'))
  } finally {
    loading.value = false
  }
}

async function togglePause() {
  if (!overview.value || actionBusy.value) return
  const next = !overview.value.paused
  actionBusy.value = true
  try {
    await post('/oj/admin/pause', { paused: next })
    notify.addMessage(
      'success',
      next ? '已暂停接收新的 OJ 提交' : '已恢复接收 OJ 提交',
    )
    await loadAll()
  } catch (cause) {
    notify.addMessage('failed', extractOjError(cause, '切换提交开关失败'))
  } finally {
    actionBusy.value = false
  }
}

async function requeueAllSe() {
  if (actionBusy.value) return
  actionBusy.value = true
  try {
    const resp = await post<ApiEnvelope<{ requeued: number }>>(
      '/oj/admin/requeue-se',
      {},
    )
    notify.addMessage(
      'success',
      `已重新入队 ${resp.data.data.requeued} 条 SE 记录`,
    )
    await loadAll()
  } catch (cause) {
    notify.addMessage('failed', extractOjError(cause, '批量补判失败'))
  } finally {
    actionBusy.value = false
  }
}

async function requeueOne(id: string) {
  if (actionBusy.value) return
  actionBusy.value = true
  try {
    await post(`/oj/admin/submissions/${encodeURIComponent(id)}/requeue`, {})
    notify.addMessage('success', '已提交重判请求')
    await loadAll()
  } catch (cause) {
    notify.addMessage('failed', extractOjError(cause, '重判失败'))
  } finally {
    actionBusy.value = false
  }
}

onMounted(() => {
  void loadAll()
})
</script>

<template>
  <div class="space-y-5 text-sm text-(--color-base)">
    <!-- 操作栏 -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <UBadge
          :color="overview?.enabled ? 'success' : 'neutral'"
          variant="subtle"
          size="sm"
        >
          {{ overview?.enabled ? '服务已启用' : '服务未启用' }}
        </UBadge>
        <UBadge
          v-if="overview?.paused"
          color="warning"
          variant="subtle"
          size="sm"
        >
          已暂停新提交
        </UBadge>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <UButton
          size="sm"
          :color="overview?.paused ? 'primary' : 'warning'"
          variant="outline"
          :icon="overview?.paused ? 'i-lucide-play' : 'i-lucide-pause'"
          :loading="actionBusy"
          :disabled="!overview?.enabled"
          @click="togglePause"
        >
          {{ overview?.paused ? '恢复新提交' : '暂停新提交' }}
        </UButton>
        <UButton
          size="sm"
          color="neutral"
          variant="outline"
          icon="i-lucide-rotate-ccw"
          :loading="actionBusy"
          @click="requeueAllSe"
        >
          批量补判 SE (24h)
        </UButton>
        <UButton
          size="sm"
          color="neutral"
          variant="ghost"
          icon="i-lucide-refresh-cw"
          :loading="loading"
          @click="loadAll"
        >
          刷新
        </UButton>
      </div>
    </div>

    <!-- 队列与节点指标 -->
    <div
      v-if="overview"
      class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      <div
        v-for="card in [
          {
            label: 'MySQL 节点',
            value: overview.languages.mysql.enabled
              ? `${overview.languages.mysql.workers} 在线`
              : '未启用',
          },
          {
            label: 'Python 节点',
            value: overview.languages.python.enabled
              ? `${overview.languages.python.workers} 在线`
              : '未启用',
          },
          {
            label: '排队 / 运行',
            value: `${overview.queue.pending} / ${overview.queue.running}`,
          },
          {
            label: '24h 完成 / SE',
            value: `${overview.queue.finished24h} / ${overview.queue.se24h}`,
          },
          {
            label: '平均排队',
            value:
              overview.queue.avgQueueMs24h !== null
                ? `${overview.queue.avgQueueMs24h} ms`
                : '—',
          },
          {
            label: '平均执行 / 同步积压',
            value: `${overview.queue.avgExecMs24h !== null ? overview.queue.avgExecMs24h + ' ms' : '—'} / ${overview.queue.syncPending}`,
          },
        ]"
        :key="card.label"
        class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1) p-3"
      >
        <div class="text-xs text-(--color-base--subtle)">{{ card.label }}</div>
        <div class="mt-1 text-base font-semibold text-(--color-base--emphasized)">
          {{ card.value }}
        </div>
      </div>
    </div>

    <!-- 节点列表 -->
    <section class="space-y-2">
      <h3 class="font-semibold text-(--color-base--emphasized)">判题节点</h3>
      <p
        v-if="overview?.workers.some((w) => w.engine)"
        class="text-xs text-(--color-base--subtle)"
      >
        Python
        指标自节点启动起累计。耗时为最近一次完成整份判题的用时，故障包含自检和通信异常。
      </p>
      <div
        class="overflow-x-auto rounded-[10px] border border-(--border-color-base)"
      >
        <table class="w-full border-collapse text-left text-xs">
          <thead>
            <tr class="border-b border-(--border-color-base) bg-(--color-surface-1)">
              <th class="px-3 py-2 font-medium">节点 ID</th>
              <th class="px-3 py-2 font-medium">语言</th>
              <th class="px-3 py-2 font-medium">状态</th>
              <th class="px-3 py-2 font-medium">引擎 / 执行中</th>
              <th class="px-3 py-2 font-medium">最近耗时 / 完成数</th>
              <th class="px-3 py-2 font-medium">故障 / 最近原因</th>
              <th class="px-3 py-2 font-medium">最近心跳</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!overview?.workers.length">
              <td
                colspan="7"
                class="px-3 py-4 text-center text-(--color-base--subtle)"
              >
                暂无已上报心跳的判题节点
              </td>
            </tr>
            <tr
              v-for="w in overview?.workers"
              :key="w.workerId"
              class="border-b border-(--border-color-base--lighter) last:border-b-0"
            >
              <td class="px-3 py-2 font-mono">{{ w.workerId }}</td>
              <td class="px-3 py-2 uppercase">{{ w.language }}</td>
              <td class="px-3 py-2">
                <UBadge
                  :color="w.online ? 'success' : 'neutral'"
                  variant="subtle"
                  size="xs"
                >
                  {{ w.online ? '在线' : '离线' }}
                </UBadge>
              </td>
              <td class="px-3 py-2">
                <template v-if="w.engine">
                  <UBadge
                    :color="
                      !w.online
                        ? 'neutral'
                        : w.engine.fallback
                          ? 'warning'
                          : 'primary'
                    "
                    variant="subtle"
                    size="xs"
                  >
                    {{
                      w.engine.active === 'unavailable'
                        ? '不可用'
                        : w.engine.active
                    }}
                    {{ w.engine.fallback ? '备用' : '' }}
                  </UBadge>
                  <span v-if="w.online" class="ml-1"
                    >{{ w.engine.running }} / {{ w.engine.concurrency }}</span
                  >
                  <div class="mt-1 text-(--color-base--subtle)">
                    上报 {{ formatTime(w.reportedAt ?? null) }}
                  </div>
                </template>
                <template v-else>—</template>
              </td>
              <td class="px-3 py-2">
                <template v-if="w.engine">
                  {{
                    w.engine.lastMs === null ? '—' : w.engine.lastMs + ' ms'
                  }}
                  / {{ w.engine.completed }}
                  <div class="mt-1 text-(--color-base--subtle)">
                    备用完成 {{ w.engine.fallbackCount }}
                  </div>
                </template>
                <template v-else>—</template>
              </td>
              <td class="px-3 py-2">
                <template v-if="w.engine">
                  {{ w.engine.failures }} /
                  {{
                    w.engine.lastIssue ? issueLabels[w.engine.lastIssue] : '—'
                  }}
                  <div
                    v-if="w.engine.lastIssueAt"
                    class="mt-1 text-(--color-base--subtle)"
                  >
                    {{ dayjs(w.engine.lastIssueAt).format('MM-DD HH:mm:ss') }}
                  </div>
                </template>
                <template v-else>—</template>
              </td>
              <td class="px-3 py-2 text-(--color-base--subtle)">
                {{
                  Date.parse(w.lastSeenAt) > 0 ? formatTime(w.lastSeenAt) : '—'
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 最近提交摘要（不含源码） -->
    <section class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-semibold text-(--color-base--emphasized)">
          最近提交摘要
          <span class="ml-1 text-xs font-normal text-(--color-base--subtle)">
            （仅展示状态，不展示用户源码）
          </span>
        </h3>
        <div class="flex items-center gap-2">
          <USelect
            v-model="languageFilter"
            :items="languageOptions"
            size="sm"
            class="w-28"
            @update:model-value="loadSubmissions"
          />
          <USelect
            v-model="statusFilter"
            :items="statusOptions"
            size="sm"
            class="w-28"
            @update:model-value="loadSubmissions"
          />
        </div>
      </div>
      <div
        class="overflow-x-auto rounded-[10px] border border-(--border-color-base)"
      >
        <table class="w-full border-collapse text-left text-xs">
          <thead>
            <tr class="border-b border-(--border-color-base) bg-(--color-surface-1)">
              <th class="px-3 py-2 font-medium">题目</th>
              <th class="px-3 py-2 font-medium">语言 / 模式</th>
              <th class="px-3 py-2 font-medium">判定</th>
              <th class="px-3 py-2 font-medium">得分 / 重试</th>
              <th class="px-3 py-2 font-medium">提交时间</th>
              <th class="px-3 py-2 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!submissions.length">
              <td
                colspan="6"
                class="px-3 py-4 text-center text-(--color-base--subtle)"
              >
                暂无匹配提交记录
              </td>
            </tr>
            <tr
              v-for="s in submissions"
              :key="s.submissionId"
              class="border-b border-(--border-color-base--lighter) last:border-b-0"
            >
              <td class="px-3 py-2 font-mono whitespace-nowrap">{{ s.pid }}</td>
              <td class="px-3 py-2 whitespace-nowrap">
                {{ s.language.toUpperCase() }} ·
                {{ s.isExam ? '考试' : s.mode === 'run' ? '运行' : '练习' }}
              </td>
              <td class="px-3 py-2 whitespace-nowrap">
                <UBadge
                  :color="verdictMeta(s.status, s.verdict).color"
                  variant="subtle"
                  size="xs"
                >
                  {{ verdictMeta(s.status, s.verdict).short }}
                </UBadge>
              </td>
              <td class="px-3 py-2 whitespace-nowrap">
                {{ s.score !== null ? `${s.score}/${s.maxScore}` : '—' }} ·
                重试 {{ s.retryCount }}
              </td>
              <td class="px-3 py-2 whitespace-nowrap text-(--color-base--subtle)">
                {{ formatTime(s.createdAt) }}
              </td>
              <td class="px-3 py-2 text-right whitespace-nowrap">
                <UButton
                  v-if="s.status !== 'pending' && s.status !== 'running'"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  icon="i-lucide-refresh-cw"
                  :disabled="actionBusy"
                  @click="requeueOne(s.submissionId)"
                >
                  重判
                </UButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 审计日志 -->
    <details class="rounded-[10px] border border-(--border-color-base) bg-(--color-surface-1)/50 p-3">
      <summary class="cursor-pointer select-none font-semibold text-(--color-base--emphasized)">
        管理操作审计日志（最近 {{ auditLogs.length }} 条）
      </summary>
      <div class="mt-2.5 space-y-1.5 text-xs">
        <div
          v-if="!auditLogs.length"
          class="py-2 text-(--color-base--subtle)"
        >
          暂无审计记录
        </div>
        <div
          v-for="log in auditLogs"
          :key="log.id"
          class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-(--border-color-base--lighter) bg-(--color-surface-0) px-2.5 py-1.5"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-medium">{{ actionLabel(log.action) }}</span>
            <span v-if="log.target" class="font-mono text-(--color-base--subtle)">
              {{ log.target.slice(0, 12) }}
            </span>
            <span v-if="log.detail" class="text-(--color-base--subtle)">
              {{ JSON.stringify(log.detail) }}
            </span>
          </div>
          <span class="text-(--color-base--subtle)">
            {{ formatTime(log.createdAt) }}
          </span>
        </div>
      </div>
    </details>
  </div>
</template>
