<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import benchData from '../../data/benchmark-data.json'

const props = defineProps<{ lang?: 'zh' | 'en' }>()
const { lang: siteLang } = useData()
const isEn = computed(() =>
  props.lang ? props.lang === 'en' : (siteLang.value || '').toLowerCase().startsWith('en'),
)

const selectedDb = ref<string>('postgresql')
const selectedScale = ref<'L1' | 'L2' | 'L3'>('L3')
const selectedModule = ref<string>('ALL')
const keyword = ref<string>('')
const sortBy = ref<'route' | 'p50Ms' | 'p95Ms' | 'p99Ms'>('p95Ms')
const sortDesc = ref<boolean>(true)

const dbList = benchData.dbs as Array<{ id: string; label: string; short: string; host: string; color: string }>
const scales: Array<'L1' | 'L2' | 'L3'> = ['L1', 'L2', 'L3']

const dbLabel = (db: { id: string; label: string }) => {
  if (!isEn.value) return db.label
  if (db.id === 'dm8') return 'Dameng DM8'
  if (db.id === 'kingbase') return 'KingbaseES V9'
  return db.label
}

const currentDbMeta = computed(() => dbList.find((d) => d.id === selectedDb.value) || dbList[0])
const currentSummary = computed(() => (benchData.matrix as any)[selectedDb.value]?.[selectedScale.value] || {})
const currentPages = computed<any[]>(
  () => (benchData.pagesByDbScale as any)[selectedDb.value]?.[selectedScale.value] || [],
)

const modules = computed(() => {
  const set = new Set<string>()
  for (const p of currentPages.value) set.add(p.module)
  return ['ALL', ...Array.from(set)]
})

const filteredPages = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = currentPages.value.filter((p) => {
    if (selectedModule.value !== 'ALL' && p.module !== selectedModule.value) return false
    if (!kw) return true
    return (
      String(p.route).toLowerCase().includes(kw) ||
      String(p.title).toLowerCase().includes(kw) ||
      String(p.api).toLowerCase().includes(kw)
    )
  })
  return [...list].sort((a, b) => {
    const dir = sortDesc.value ? -1 : 1
    if (sortBy.value === 'route') return String(a.route).localeCompare(String(b.route)) * dir
    return (Number(a[sortBy.value] || 0) - Number(b[sortBy.value] || 0)) * dir
  })
})

function badgeClass(ms: number) {
  if (ms < 50) return 'ms-good'
  if (ms < 120) return 'ms-ok'
  if (ms < 250) return 'ms-warn'
  return 'ms-slow'
}

function toggleSort(col: 'route' | 'p50Ms' | 'p95Ms' | 'p99Ms') {
  if (sortBy.value === col) sortDesc.value = !sortDesc.value
  else {
    sortBy.value = col
    sortDesc.value = col !== 'route'
  }
}
</script>

<template>
  <div class="bench-explorer">
    <div class="bench-controls">
      <div class="bench-tabs" role="tablist" :aria-label="isEn ? 'Database engine' : '数据库引擎'">
        <button
          v-for="db in dbList"
          :key="db.id"
          type="button"
          role="tab"
          :aria-selected="selectedDb === db.id"
          :class="['bench-tab', { active: selectedDb === db.id }]"
          @click="selectedDb = db.id"
        >
          {{ dbLabel(db) }}
        </button>
      </div>

      <div class="bench-subcontrols">
        <div class="bench-pills" role="group" :aria-label="isEn ? 'Data scale' : '数据量级'">
          <button
            v-for="sc in scales"
            :key="sc"
            type="button"
            :aria-pressed="selectedScale === sc"
            :class="['bench-pill', { active: selectedScale === sc }]"
            @click="selectedScale = sc"
          >
            {{ sc }}
          </button>
        </div>

        <select v-model="selectedModule" class="bench-select" :aria-label="isEn ? 'Module filter' : '模块筛选'">
          <option v-for="m in modules" :key="m" :value="m">
            {{ m === 'ALL' ? (isEn ? 'All Modules' : '全部模块') : m }}
          </option>
        </select>

        <input
          v-model="keyword"
          type="search"
          class="bench-input"
          :placeholder="isEn ? 'Filter route / title / API...' : '搜索路由 / 页面名 / 接口路径...'"
        />
      </div>
    </div>

    <div class="bench-host-note">
      {{ isEn ? 'Host environment:' : '实测环境：' }}<code>{{ currentDbMeta?.host }}</code>
      <span class="bench-count">
        {{ isEn ? `Showing ${filteredPages.length} routes` : `当前显示 ${filteredPages.length} 个页面` }}
      </span>
    </div>

    <div class="bench-kpis">
      <div class="bench-kpi">
        <span class="k-label">{{ isEn ? 'Seeded Rows' : '实查总行数' }}</span>
        <strong class="k-val">{{ Number(currentSummary.totalRows || 0).toLocaleString() }}</strong>
      </div>
      <div class="bench-kpi">
        <span class="k-label">{{ isEn ? 'Covered Pages' : '覆盖页面数' }}</span>
        <strong class="k-val">{{ currentSummary.pagesCount || 0 }}</strong>
      </div>
      <div class="bench-kpi">
        <span class="k-label">{{ isEn ? 'Sustained QPS' : '持续 QPS' }}</span>
        <strong class="k-val">{{ currentSummary.qps || 0 }}</strong>
      </div>
      <div class="bench-kpi">
        <span class="k-label">P50 / P95 / P99 (ms)</span>
        <strong class="k-val k-val-sm">
          {{ currentSummary.p50Ms }} / {{ currentSummary.p95Ms }} / {{ currentSummary.p99Ms }}
        </strong>
      </div>
      <div class="bench-kpi">
        <span class="k-label">{{ isEn ? 'Biz Pass Rate' : '业务码通过率' }}</span>
        <strong class="k-val k-pass">{{ ((currentSummary.bizPassRate || 0) * 100).toFixed(2) }}%</strong>
      </div>
    </div>

    <div class="bench-table-wrap">
      <table class="bench-table">
        <thead>
          <tr>
            <th class="sortable" @click="toggleSort('route')">
              {{ isEn ? 'Route' : '页面路由' }}
              <span v-if="sortBy === 'route'">{{ sortDesc ? '↓' : '↑' }}</span>
            </th>
            <th>{{ isEn ? 'Page' : '页面名称' }}</th>
            <th>{{ isEn ? 'Module' : '模块' }}</th>
            <th>{{ isEn ? 'Primary API' : '首屏主接口' }}</th>
            <th class="num">{{ isEn ? 'Samples' : '样本' }}</th>
            <th class="num sortable" @click="toggleSort('p50Ms')">
              P50 (ms) <span v-if="sortBy === 'p50Ms'">{{ sortDesc ? '↓' : '↑' }}</span>
            </th>
            <th class="num sortable" @click="toggleSort('p95Ms')">
              P95 (ms) <span v-if="sortBy === 'p95Ms'">{{ sortDesc ? '↓' : '↑' }}</span>
            </th>
            <th class="num sortable" @click="toggleSort('p99Ms')">
              P99 (ms) <span v-if="sortBy === 'p99Ms'">{{ sortDesc ? '↓' : '↑' }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in filteredPages" :key="row.route">
            <td><code>{{ row.route }}</code></td>
            <td>{{ row.title }}</td>
            <td><span class="mod-tag">{{ row.module }}</span></td>
            <td class="api-cell"><code>{{ row.api }}</code></td>
            <td class="num">{{ row.samples }}</td>
            <td class="num">{{ row.p50Ms }}</td>
            <td class="num">
              <span :class="['ms-badge', badgeClass(row.p95Ms)]">{{ row.p95Ms }}</span>
            </td>
            <td class="num">{{ row.p99Ms }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.bench-explorer {
  margin: 20px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 16px;
  background: var(--vp-c-bg-soft);
}
.bench-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 14px;
}
.bench-tabs,
.bench-subcontrols,
.bench-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.bench-tab,
.bench-pill {
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s,
    color 0.15s;
}
.bench-tab:hover,
.bench-pill:hover {
  border-color: var(--vp-c-brand-1);
}
.bench-tab.active,
.bench-pill.active {
  background: var(--vp-button-brand-bg);
  border-color: var(--vp-button-brand-bg);
  color: #fff;
}
.bench-select,
.bench-input {
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}
.bench-input {
  flex: 1;
  min-width: 180px;
}
.bench-kpis {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 14px;
}
.bench-kpi:last-child {
  grid-column: 1 / -1;
}
@media (min-width: 720px) {
  .bench-kpis {
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.8fr) minmax(0, 0.85fr) minmax(0, 1.55fr) minmax(0, 0.95fr);
  }
  .bench-kpi:last-child {
    grid-column: auto;
  }
}
.bench-host-note {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  margin-bottom: 10px;
}
.bench-count {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}
.bench-kpi {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.k-label {
  font-size: 11.5px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}
.k-val {
  font-size: 14px;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-1);
  white-space: nowrap;
}
.k-val-sm {
  font-size: 12.5px;
}
.k-pass {
  color: #15803d;
}
.bench-table-wrap {
  max-height: 460px;
  overflow: auto;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}
.bench-table {
  width: 100%;
  border-collapse: collapse;
  margin: 0 !important;
  font-size: 12.5px;
  display: table !important;
}
.bench-table th,
.bench-table td {
  padding: 7px 10px;
  border-bottom: 1px solid var(--vp-c-divider);
  white-space: nowrap;
}
.bench-table th {
  position: sticky;
  top: 0;
  background: var(--vp-c-bg-soft);
  z-index: 1;
  text-align: left;
}
.bench-table th.num,
.bench-table td.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.sortable {
  cursor: pointer;
  user-select: none;
}
.api-cell {
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mod-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}
.ms-badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-weight: 600;
  font-size: 12px;
}
.ms-good {
  background: rgba(34, 197, 94, 0.16);
  color: #166534;
}
.ms-ok {
  background: rgba(56, 189, 248, 0.18);
  color: #075985;
}
.ms-warn {
  background: rgba(245, 158, 11, 0.2);
  color: #92400e;
}
.ms-slow {
  background: rgba(239, 68, 68, 0.16);
  color: #991b1b;
}
</style>

<style>
.dark .bench-explorer .k-pass {
  color: #4ade80;
}
.dark .bench-explorer .ms-good {
  background: rgba(34, 197, 94, 0.22);
  color: #86efac;
}
.dark .bench-explorer .ms-ok {
  background: rgba(56, 189, 248, 0.22);
  color: #7dd3fc;
}
.dark .bench-explorer .ms-warn {
  background: rgba(245, 158, 11, 0.24);
  color: #fcd34d;
}
.dark .bench-explorer .ms-slow {
  background: rgba(239, 68, 68, 0.24);
  color: #fca5a5;
}
</style>
