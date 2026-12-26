<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import benchData from '../../data/benchmark-data.json'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const pgL3 = benchData.matrix.postgresql.L3
const mysqlL3 = benchData.matrix.mysql8.L3
const exp = benchData.export100k
const soak = benchData.soak

const optLabelEn: Record<string, string> = {
  'OPT-1': 'API Log Page 1 (3M rows)',
  'OPT-2': 'Oper Log Page 10,000 (4M rows)',
  'OPT-3': 'Oper Log Page 1 (4M rows)',
  'OPT-4': 'Login Log Page 1 (1.5M rows)',
}

const topOpts = computed(() =>
  benchData.optimizations.slice(0, 4).map((o) => ({
    id: o.id,
    label: isEn.value ? (optLabelEn[o.id] ?? o.target) : o.name.replace(/（[^）]*OFFSET[^）]*）/, '（400 万行）'),
    before: o.beforeP95Ms,
    after: o.afterP95Ms,
    speedup: o.speedup,
    beforePct: Math.min(100, Math.round((o.beforeP95Ms / 1020) * 100)),
    afterPct: Math.max(3, Math.round((o.afterP95Ms / 1020) * 100)),
  })),
)

const dbs = computed(() =>
  benchData.dbs.map((db) => {
    const l3 = (benchData.matrix as Record<string, any>)[db.id]?.L3
    return {
      id: db.id,
      name: isEn.value
        ? db.id === 'dm8'
          ? 'Dameng DM8'
          : db.id === 'kingbase'
            ? 'KingbaseES V9'
            : db.label
        : db.label,
      group: db.hostGroup === 'node-a' || db.hostGroup === '104' ? 'Node A' : 'Node B',
      rows: Number(l3?.totalRows || 0),
      pages: Number(l3?.pagesCount || 0),
      p50: Number(l3?.p50Ms || 0),
      p95: Number(l3?.p95Ms || 0),
      qps: Number(l3?.qps || 0),
      pass: `${((l3?.bizPassRate || 1) * 100).toFixed(0)}%`,
    }
  }),
)

const copy = computed(() =>
  isEn.value
    ? {
        eyebrow: '10M-ROW ZERO-MOCK BENCHMARK',
        title: 'Measured across 5 databases and 103 real routes',
        more: 'Full benchmark & repro',
        moreLink: withBase('/en/guide/benchmark'),
        optHead: 'Query optimization before vs after (PG 16 · 10.07M rows · P95)',
        before: 'Before',
        after: 'After',
        dbHead: '5-database L3 (10M+ rows) verification matrix',
        exportLabel: '100k-row streaming CSV export',
        exportVal: `${(exp.elapsedMs / 1000).toFixed(2)}s · ${Math.round(exp.rowsPerSec).toLocaleString()} rows/s · ${exp.peakHeapDeltaMb} MB heap delta`,
        soakLabel: `${soak.durationMinutes} min soak stability`,
        soakVal: `${soak.k6Summary.totalRequests.toLocaleString()} reqs · ${soak.k6Summary.qps} QPS · ${soak.pinnedThreadCount} pinned virtual threads`,
        pgNote: `PG 16 L3: P50 ${pgL3.p50Ms} ms / P95 ${pgL3.p95Ms} ms (${pgL3.qps} QPS) · MySQL 8.4 L3: P50 ${mysqlL3.p50Ms} ms / P95 ${mysqlL3.p95Ms} ms`,
        footnote:
          'Node A = native x86_64 KVM (PG 16, MySQL 8.4); Node B = QEMU ARM64 TCG emulation on openEuler 24.03 (openGauss, DM8, KingbaseES) for 10M-row SQL compatibility and 200 VU zero-error verification. Strict ACID on all 5 DBs.',
      }
    : {
        eyebrow: '千万级真实压测实证 · 零 MOCK',
        title: '五大数据库 × 全系统 103 页真实压测，严开 ACID 持久化',
        more: '查看完整压测与复现',
        moreLink: withBase('/guide/benchmark'),
        optHead: '千万级高频查询优化前后 P95 对比（PG 16 · 1,007 万行）',
        before: '优化前',
        after: '优化后',
        dbHead: '五大数据库 L3 千万级（70% 头部租户倾斜）实测总览',
        exportLabel: '10 万行 Keyset 流式导出',
        exportVal: `${(exp.elapsedMs / 1000).toFixed(2)} 秒 · ${Math.round(exp.rowsPerSec).toLocaleString()} 行/秒 · 堆增量 ${exp.peakHeapDeltaMb} MB`,
        soakLabel: `${soak.durationMinutes} 分钟长稳浸泡`,
        soakVal: `${soak.k6Summary.totalRequests.toLocaleString()} 次请求 · ${soak.k6Summary.qps} QPS · 虚拟线程 Pin ${soak.pinnedThreadCount} 次`,
        pgNote: `PG 16 千万级 P50 ${pgL3.p50Ms} ms / P95 ${pgL3.p95Ms} ms（${pgL3.qps} QPS）· MySQL 8.4 P50 ${mysqlL3.p50Ms} ms / P95 ${mysqlL3.p95Ms} ms`,
        footnote:
          'Node A 为原生 x86_64 KVM（PG 16、MySQL 8.4）；Node B 为 openEuler 24.03 ARM64 QEMU 软件仿真（openGauss、达梦、金仓），验证千万级 SQL 兼容与 200 VU 零崩溃，绝对毫秒数不与 Node A 直接横比。',
      },
)
</script>

<template>
  <div class="ms-hb">
    <div class="ms-hb-top">
      <div class="ms-hb-head">
        <span class="ms-hb-eye"><i></i>{{ copy.eyebrow }}</span>
        <p class="ms-hb-title">{{ copy.title }}</p>
      </div>
      <a class="ms-hb-link" :href="copy.moreLink">
        {{ copy.more }}<span aria-hidden="true">→</span>
      </a>
    </div>

    <div class="ms-hb-grid">
      <!-- Left: Before vs After query optimization SVG bars -->
      <div class="ms-hb-card">
        <div class="ms-hb-card-h">
          <span>{{ copy.optHead }}</span>
          <span class="ms-hb-legend">
            <em><i class="dot-before"></i>{{ copy.before }}</em>
            <em><i class="dot-after"></i>{{ copy.after }}</em>
          </span>
        </div>

        <ul class="ms-hb-bars">
          <li v-for="item in topOpts" :key="item.id">
            <div class="ms-hb-bar-meta">
              <span class="ms-hb-bar-name">{{ item.label }}</span>
              <span class="ms-hb-speed">{{ item.speedup.toFixed(2) }}x</span>
            </div>
            <div class="ms-hb-tracks">
              <div class="ms-hb-track">
                <span class="ms-hb-fill is-before" :style="{ width: `${item.beforePct}%` }"></span>
                <code class="ms-hb-num is-muted">{{ item.before }} ms</code>
              </div>
              <div class="ms-hb-track">
                <span class="ms-hb-fill is-after" :style="{ width: `${item.afterPct}%` }"></span>
                <code class="ms-hb-num is-strong">{{ item.after }} ms</code>
              </div>
            </div>
          </li>
        </ul>

        <div class="ms-hb-pills">
          <div class="ms-hb-pill">
            <span>{{ copy.exportLabel }}</span>
            <strong>{{ copy.exportVal }}</strong>
          </div>
          <div class="ms-hb-pill">
            <span>{{ copy.soakLabel }}</span>
            <strong>{{ copy.soakVal }}</strong>
          </div>
        </div>
      </div>

      <!-- Right: 5-DB L3 verified matrix -->
      <div class="ms-hb-card">
        <div class="ms-hb-card-h">
          <span>{{ copy.dbHead }}</span>
          <span class="ms-hb-sub">{{ copy.pgNote }}</span>
        </div>

        <div class="ms-hb-dbs">
          <div v-for="db in dbs" :key="db.id" class="ms-hb-db">
            <div class="ms-hb-db-id">
              <strong>{{ db.name }}</strong>
              <span class="ms-hb-node" :class="db.group === 'Node A' ? 'is-a' : 'is-b'">
                {{ db.group }}
              </span>
            </div>
            <div class="ms-hb-db-metrics">
              <span>
                <em>{{ isEn ? 'Rows' : '行数' }}</em>
                <code>{{ (db.rows / 1e6).toFixed(2) }}M</code>
              </span>
              <span>
                <em>{{ isEn ? 'Routes' : '页面' }}</em>
                <code>{{ db.pages }}</code>
              </span>
              <span>
                <em>P50 / P95</em>
                <code>{{ db.p50 }} / {{ db.p95 }} ms</code>
              </span>
              <span>
                <em>{{ isEn ? 'Pass' : '通过' }}</em>
                <code class="is-pass">{{ db.pass }}</code>
              </span>
            </div>
          </div>
        </div>

        <p class="ms-hb-foot">{{ copy.footnote }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ms-hb {
  margin-top: 8px;
  padding: 28px 0 44px;
  border-top: 1px solid var(--line);
}

.ms-hb-top {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 22px;
}

.ms-hb-eye {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  font: 600 11px/16px var(--mono);
  letter-spacing: 0.14em;
  color: var(--sun-pale);
}

.ms-hb-eye i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--sun);
}

.ms-hb-title {
  margin-top: 6px;
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  color: var(--ink);
}

.ms-hb-link {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  padding: 6px 14px;
  border: 1px solid var(--line-2);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink);
  transition:
    border-color 0.2s,
    color 0.2s,
    background-color 0.2s;
}

.ms-hb-link:hover {
  border-color: var(--sun);
  color: var(--sun-pale);
  background: rgba(249, 144, 31, 0.08);
}

.ms-hb-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 18px;
}

.ms-hb-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
}

.ms-hb-card::before {
  content: '';
  position: absolute;
  top: -1px;
  right: 16px;
  left: 16px;
  height: 1px;
  background: linear-gradient(90deg, rgba(var(--pale), 0.75), rgba(249, 144, 31, 0.4) 36%, transparent 80%);
}

.ms-hb-card-h {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--mute);
}

.ms-hb-sub {
  font: 400 11.5px/18px var(--mono);
  color: var(--faint);
}

.ms-hb-legend {
  display: inline-flex;
  gap: 12px;
  font-size: 12px;
  color: var(--faint);
}

.ms-hb-legend em {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  font-style: normal;
}

.ms-hb-legend i {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.dot-before {
  background: rgba(var(--fg), 0.22);
}

.dot-after {
  background: var(--sun);
}

.ms-hb-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ms-hb-bar-meta {
  display: flex;
  gap: 10px;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 4px;
}

.ms-hb-bar-name {
  font-size: 13px;
  color: var(--ink);
}

.ms-hb-speed {
  padding: 1px 8px;
  border: 1px solid rgba(249, 144, 31, 0.45);
  border-radius: 999px;
  font: 600 11.5px/18px var(--mono);
  color: var(--sun-pale);
  background: rgba(249, 144, 31, 0.12);
}

.ms-hb-tracks {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ms-hb-track {
  display: flex;
  gap: 8px;
  align-items: center;
}

.ms-hb-fill {
  height: 7px;
  border-radius: 4px;
  transition: width 0.6s var(--ease);
}

.ms-hb-fill.is-before {
  background: rgba(var(--fg), 0.2);
}

.ms-hb-fill.is-after {
  background: linear-gradient(90deg, var(--sun-pale), var(--sun));
}

.ms-hb-num {
  flex: none;
  font: 500 11.5px/16px var(--mono);
  font-variant-numeric: tabular-nums;
}

.ms-hb-num.is-muted {
  color: var(--faint);
}

.ms-hb-num.is-strong {
  color: var(--ink);
}

.ms-hb-pills {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: auto;
  padding-top: 16px;
}

.ms-hb-pill {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--well);
}

.ms-hb-pill span {
  display: block;
  font-size: 11.5px;
  color: var(--faint);
}

.ms-hb-pill strong {
  display: block;
  margin-top: 2px;
  font: 500 12px/18px var(--mono);
  color: var(--ink);
}

.ms-hb-dbs {
  display: flex;
  flex-direction: column;
}

.ms-hb-db {
  display: grid;
  grid-template-columns: minmax(140px, 1fr) auto;
  gap: 8px 16px;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid var(--line);
}

.ms-hb-db:first-child {
  border-top: 0;
  padding-top: 2px;
}

.ms-hb-db-id {
  display: flex;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.ms-hb-db-id strong {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
}

.ms-hb-node {
  padding: 1px 6px;
  border-radius: 4px;
  font: 500 10.5px/16px var(--mono);
  white-space: nowrap;
}

.ms-hb-node.is-a {
  border: 1px solid rgba(249, 144, 31, 0.45);
  color: var(--sun-pale);
  background: rgba(249, 144, 31, 0.1);
}

.ms-hb-node.is-b {
  border: 1px solid var(--line-2);
  color: var(--faint);
  background: rgba(var(--fg), 0.04);
}

.ms-hb-db-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  justify-content: flex-end;
}

.ms-hb-db-metrics span {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.ms-hb-db-metrics em {
  font-size: 10.5px;
  font-style: normal;
  color: var(--faint);
}

.ms-hb-db-metrics code {
  font: 500 12px/18px var(--mono);
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}

.ms-hb-db-metrics code.is-pass {
  color: #16a34a;
}

.ms-hb-foot {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  line-height: 19px;
  color: var(--faint);
}

@media (max-width: 1100px) {
  .ms-hb-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .ms-hb-pills {
    grid-template-columns: minmax(0, 1fr);
  }

  .ms-hb-db {
    grid-template-columns: minmax(0, 1fr);
  }

  .ms-hb-db-metrics {
    justify-content: flex-start;
  }

  .ms-hb-db-metrics span {
    align-items: flex-start;
  }
}
</style>

<style>
.dark .ms-hb .ms-hb-db-metrics code.is-pass {
  color: #4ade80;
}
</style>
