<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import benchData from '../../data/benchmark-data.json'

type SectionKind = 'matrix' | 'opt' | 'breakpoint' | 'heatmap' | 'soak' | 'all'

const props = withDefaults(defineProps<{ section?: SectionKind }>(), {
  section: 'all',
})

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const show = (k: Exclude<SectionKind, 'all'>) => props.section === 'all' || props.section === k

const matrixMetric = ref<'p95Ms' | 'qps' | 'p50Ms'>('p95Ms')
const bpNode = ref<'node-a' | 'node-b'>('node-a')
const hoverInfo = ref<string>('')

const dbName = (id: string) => {
  if (!isEn.value) {
    return (
      {
        postgresql: 'PostgreSQL 16',
        mysql8: 'MySQL 8.4',
        opengauss: 'openGauss 6.0',
        dm8: '达梦 DM8',
        kingbase: '金仓 KingbaseES',
      }[id] ?? id
    )
  }
  return (
    {
      postgresql: 'PostgreSQL 16',
      mysql8: 'MySQL 8.4',
      opengauss: 'openGauss 6.0',
      dm8: 'Dameng DM8',
      kingbase: 'KingbaseES V9',
    }[id] ?? id
  )
}

const dbShort = (id: string) => {
  if (!isEn.value) {
    return (
      {
        postgresql: 'PG 16',
        mysql8: 'MySQL 8.4',
        opengauss: 'openGauss',
        dm8: '达梦 DM8',
        kingbase: '金仓 V9',
      }[id] ?? id
    )
  }
  return (
    {
      postgresql: 'PG 16',
      mysql8: 'MySQL 8.4',
      opengauss: 'openGauss',
      dm8: 'DM8',
      kingbase: 'Kingbase',
    }[id] ?? id
  )
}

const moduleEn: Record<string, string> = {
  AI中心: 'AI Center',
  工作台: 'Workbench',
  地理信息: 'GIS & Maps',
  开放平台: 'Open Platform',
  租户运营: 'Tenant Ops',
  审计日志: 'Audit Logs',
  组织权限: 'Org & RBAC',
  系统配置: 'System Config',
  运维监控: 'Ops Monitor',
  内容与反馈: 'Content',
  审批流: 'Workflow',
  低代码开发: 'Low-Code',
  消息通知: 'Notifications',
  埋点分析: 'Analytics',
}

const optEn: Record<string, string> = {
  'OPT-1': 'API Log Page 1 (3M rows)',
  'OPT-2': 'Oper Log Page 10,000 (4M rows)',
  'OPT-3': 'Oper Log Page 1 (4M rows)',
  'OPT-4': 'Login Log Page 1 (1.5M rows)',
  'OPT-5': 'Error Log Status Filter (500k)',
  'OPT-6': 'Low-Code Form Page (1M rows)',
  'OPT-7': 'Slow API Filter Page (3M rows)',
  'OPT-8': 'Pinned Notice Sort Page (50k)',
}

const SCALES: Array<'L1' | 'L2' | 'L3'> = ['L1', 'L2', 'L3']
const NODE_A_IDS = ['postgresql', 'mysql8']
const NODE_B_IDS = ['opengauss', 'dm8', 'kingbase']
const DB_IDS = [...NODE_A_IDS, ...NODE_B_IDS]

const SCALE_COLORS = {
  L1: '#f5b971',
  L2: '#f9901f',
  L3: '#b4501c',
}

const DB_LINE_COLORS: Record<string, string> = {
  postgresql: '#f9901f',
  mysql8: '#38bdf8',
  opengauss: '#a78bfa',
  dm8: '#fbbf24',
  kingbase: '#34d399',
}

// 1. Matrix bar chart data (Node A & Node B split y-axis)
const matrixMeta = computed(() => {
  const m = matrixMetric.value
  const unit = m === 'qps' ? ' QPS' : ' ms'
  const aMax = m === 'qps' ? 340 : m === 'p50Ms' ? 40 : 120
  const bMax = m === 'qps' ? 32 : m === 'p50Ms' ? 900 : 4400
  const val = (dbId: string, sc: 'L1' | 'L2' | 'L3') =>
    Number((benchData.matrix as Record<string, any>)[dbId]?.[sc]?.[m] ?? 0)
  return { unit, aMax, bMax, val }
})

// 2. Optimizations before vs after
const optRows = computed(() => {
  const maxMs = Math.max(...benchData.optimizations.map((o) => o.beforeP95Ms), 1020)
  return benchData.optimizations.map((o, idx) => ({
    idx,
    id: o.id,
    label: isEn.value ? (optEn[o.id] ?? o.target) : o.name.replace(/（[^）]*OFFSET[^）]*）/, '（400 万行）'),
    before: o.beforeP95Ms,
    after: o.afterP95Ms,
    speedup: o.speedup,
    beforeW: Math.max(8, (o.beforeP95Ms / maxMs) * 440),
    afterW: Math.max(8, (o.afterP95Ms / maxMs) * 440),
  }))
})

// 3. Concurrency breakpoint curves
const bpData = computed(() => {
  const ids = bpNode.value === 'node-a' ? NODE_A_IDS : NODE_B_IDS
  const vus = [10, 25, 50, 100, 150, 200]
  const allSteps = ids.flatMap((id) => ((benchData.breakpoints as Record<string, any>)[id]?.steps ?? []) as any[])
  const maxQps = Math.ceil(Math.max(...allSteps.map((s) => Number(s.qps || 0)), 10) * 1.15)
  const maxP95 = Math.ceil(Math.max(...allSteps.map((s) => Number(s.p95Ms || 0)), 100) * 1.12)
  const xAt = (idx: number, x0: number, w: number) => x0 + (idx / (vus.length - 1)) * w

  const series = ids.map((id) => {
    const raw = (benchData.breakpoints as Record<string, any>)[id]
    const steps = (raw?.steps ?? []) as any[]
    return {
      id,
      name: dbName(id),
      scale: raw?.scale ?? '',
      peakQps: raw?.peakQps ?? 0,
      peakVus: raw?.peakVus ?? 0,
      color: DB_LINE_COLORS[id],
      qpsPts: steps
        .map((s, i) => `${xAt(i, 58, 360).toFixed(1)},${(240 - (s.qps / maxQps) * 185).toFixed(1)}`)
        .join(' '),
      p95Pts: steps
        .map((s, i) => `${xAt(i, 536, 360).toFixed(1)},${(240 - (s.p95Ms / maxP95) * 185).toFixed(1)}`)
        .join(' '),
      steps: steps.map((s, i) => ({
        vus: s.vus,
        qps: s.qps,
        p95Ms: s.p95Ms,
        qx: xAt(i, 58, 360),
        qy: 240 - (s.qps / maxQps) * 185,
        px: xAt(i, 536, 360),
        py: 240 - (s.p95Ms / maxP95) * 185,
      })),
    }
  })

  return { vus, maxQps, maxP95, series, xAt }
})

// 4. L3 Module x DB Heatmap
const heatmapRows = computed(() => {
  const pgPages = (benchData.pagesByDbScale as Record<string, any>).postgresql?.L3 ?? []
  const modMap = new Map<string, number>()
  for (const p of pgPages) {
    modMap.set(p.module, (modMap.get(p.module) || 0) + 1)
  }
  const modules = Array.from(modMap.entries())
  const median = (vals: number[]) => {
    if (!vals.length) return null
    const s = [...vals].sort((a, b) => a - b)
    const m = Math.floor(s.length / 2)
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
  }
  return modules.map(([mod, count]) => {
    const cells = DB_IDS.map((dbId) => {
      const pages = ((benchData.pagesByDbScale as Record<string, any>)[dbId]?.L3 ?? []).filter(
        (p: any) => p.module === mod,
      )
      const val = median(pages.map((p: any) => Number(p.p95Ms || 0)))
      return { dbId, val }
    })
    return {
      mod,
      label: isEn.value ? (moduleEn[mod] ?? mod) : mod,
      count,
      cells,
    }
  })
})

function heatTier(ms: number | null) {
  if (ms === null) return 'is-na'
  if (ms < 50) return 'is-good'
  if (ms < 100) return 'is-ok'
  if (ms < 200) return 'is-warn'
  return 'is-slow'
}

// 5. Soak stability timeline + Chrome warm TTI
const soakChart = computed(() => {
  const samples = (benchData.soak.samples ?? []) as Array<{
    tSec: number
    heapMb: number
    cpuPct: number
    hikariActive: number
    probeRtMs: number
  }>
  const maxT = Math.max(...samples.map((s) => s.tSec), 600)
  const maxHeap = 800
  const pts = samples.map((s) => ({
    x: 56 + (s.tSec / maxT) * 430,
    yHeap: 242 - (s.heapMb / maxHeap) * 164,
    yCpu: 242 - (Math.min(100, s.cpuPct) / 100) * 164,
    ...s,
  }))
  const heapLine = pts.map((p) => `${p.x.toFixed(1)},${p.yHeap.toFixed(1)}`).join(' ')
  const heapArea = pts.length
    ? `M ${pts[0].x.toFixed(1)},242 L ${pts.map((p) => `${p.x.toFixed(1)},${p.yHeap.toFixed(1)}`).join(' L ')} L ${pts[pts.length - 1].x.toFixed(1)},242 Z`
    : ''
  const cpuLine = pts.map((p) => `${p.x.toFixed(1)},${p.yCpu.toFixed(1)}`).join(' ')
  const minHeap = Math.min(...samples.map((s) => s.heapMb))
  const maxHeapSeen = Math.max(...samples.map((s) => s.heapMb))

  const chromePages = (['L1', 'L2', 'L3'] as const).map((sc) => {
    const scData = (benchData.chrome.scales as Record<string, any>)[sc]
    const warm = (scData.pages as any[]).slice(1)
    return {
      scale: sc,
      warmMin: Math.min(...warm.map((p) => p.ttiMs)),
      warmMax: Math.max(...warm.map((p) => p.ttiMs)),
      avgWarm: Math.round(warm.reduce((a, b) => a + b.ttiMs, 0) / warm.length),
      heapMb: Math.max(...(scData.pages as any[]).map((p) => p.heapMb)),
      errors: scData.consoleErrors + scData.pageErrors,
    }
  })

  return { pts, heapLine, heapArea, cpuLine, minHeap, maxHeapSeen, chromePages }
})
</script>

<template>
  <div class="ms-bc-wrap">
    <!-- 1. 5 DBs x 3 Scales Matrix -->
    <div v-if="show('matrix')" class="ms-bc-card">
      <div class="ms-bc-head">
        <div>
          <h4 class="ms-bc-title">
            {{
              isEn
                ? '5 Databases × 3 Scales (150k / 2M / 10M Rows) Full-Route Matrix'
                : '五大数据库 × 三大数据级（15 万 / 200 万 / 1,000 万行）全页面矩阵'
            }}
          </h4>
          <p class="ms-bc-sub">
            {{
              isEn
                ? 'Independent Y-axes separate native x86_64 KVM (Node A) from QEMU ARM64 emulation (Node B). 0% HTTP errors across all 15 runs.'
                : '左右采用独立纵轴，透明区分原生 x86_64 KVM（Node A）与 QEMU ARM64 软件仿真（Node B），15 组压测 0% 错误。'
            }}
          </p>
        </div>
        <div class="ms-bc-seg" role="group" :aria-label="isEn ? 'Metric selector' : '指标切换'">
          <button type="button" :class="{ active: matrixMetric === 'p95Ms' }" @click="matrixMetric = 'p95Ms'">
            P95 (ms)
          </button>
          <button type="button" :class="{ active: matrixMetric === 'p50Ms' }" @click="matrixMetric = 'p50Ms'">
            P50 (ms)
          </button>
          <button type="button" :class="{ active: matrixMetric === 'qps' }" @click="matrixMetric = 'qps'">
            QPS
          </button>
        </div>
      </div>

      <div class="ms-bc-legend">
        <span><i :style="{ background: SCALE_COLORS.L1 }"></i>{{ isEn ? 'L1 (150k+ rows)' : 'L1 十万级 (15万+)' }}</span>
        <span><i :style="{ background: SCALE_COLORS.L2 }"></i>{{ isEn ? 'L2 (2M+ rows)' : 'L2 百万级 (200万+)' }}</span>
        <span><i :style="{ background: SCALE_COLORS.L3 }"></i>{{ isEn ? 'L3 (10M+ rows)' : 'L3 千万级 (1000万+)' }}</span>
        <span v-if="hoverInfo" class="ms-bc-tip">{{ hoverInfo }}</span>
      </div>

      <svg class="ms-bc-svg" viewBox="0 0 920 330" role="img" :aria-label="isEn ? 'Database scale matrix chart' : '五库三级矩阵图'">
        <!-- Node A panel -->
        <rect x="8" y="8" width="388" height="314" rx="10" class="ms-panel-bg" />
        <text x="202" y="30" text-anchor="middle" class="ms-panel-lbl">
          {{ isEn ? 'Node A · Native x86_64 KVM (Own Axis)' : 'Node A · 原生 x86_64 KVM（独立刻度）' }}
        </text>
        <g v-for="step in 4" :key="'ga-' + step">
          <line :x1="56" :y1="268 - (step * 204) / 4" :x2="378" :y2="268 - (step * 204) / 4" class="ms-grid-ln" />
          <text x="50" :y="272 - (step * 204) / 4" text-anchor="end" class="ms-ax-lbl">
            {{ Math.round((matrixMeta.aMax * step) / 4) }}
          </text>
        </g>
        <line x1="56" y1="268" x2="378" y2="268" class="ms-ax-ln" />
        <text x="50" y="272" text-anchor="end" class="ms-ax-lbl">0</text>

        <g v-for="(dbId, di) in NODE_A_IDS" :key="dbId">
          <g v-for="(sc, si) in SCALES" :key="dbId + sc">
            <rect
              :x="84 + di * 150 + si * 34"
              :y="268 - Math.min(204, (matrixMeta.val(dbId, sc) / matrixMeta.aMax) * 204)"
              width="28"
              :height="Math.max(3, Math.min(204, (matrixMeta.val(dbId, sc) / matrixMeta.aMax) * 204))"
              rx="4"
              :fill="SCALE_COLORS[sc]"
              class="ms-bar"
              @mouseenter="hoverInfo = `${dbName(dbId)} ${sc}: ${matrixMeta.val(dbId, sc)}${matrixMeta.unit}`"
              @mouseleave="hoverInfo = ''"
            />
            <text
              :x="98 + di * 150 + si * 34"
              :y="262 - Math.min(204, (matrixMeta.val(dbId, sc) / matrixMeta.aMax) * 204)"
              text-anchor="middle"
              class="ms-val-lbl"
            >
              {{ Math.round(matrixMeta.val(dbId, sc)) }}
            </text>
          </g>
          <text :x="132 + di * 150" y="290" text-anchor="middle" class="ms-db-lbl">{{ dbName(dbId) }}</text>
          <text :x="132 + di * 150" y="306" text-anchor="middle" class="ms-ax-lbl">
            {{ dbId === 'postgresql' ? (isEn ? '103 routes' : '103 页') : isEn ? '91 routes' : '91 页' }}
          </text>
        </g>

        <!-- Node B panel -->
        <rect x="412" y="8" width="500" height="314" rx="10" class="ms-panel-bg" />
        <text x="662" y="30" text-anchor="middle" class="ms-panel-lbl">
          {{ isEn ? 'Node B · ARM64 QEMU TCG Emulation (Own Axis)' : 'Node B · ARM64 QEMU 仿真（独立刻度）' }}
        </text>
        <g v-for="step in 4" :key="'gb-' + step">
          <line :x1="468" :y1="268 - (step * 204) / 4" :x2="894" :y2="268 - (step * 204) / 4" class="ms-grid-ln" />
          <text x="462" :y="272 - (step * 204) / 4" text-anchor="end" class="ms-ax-lbl">
            {{ Math.round((matrixMeta.bMax * step) / 4) }}
          </text>
        </g>
        <line x1="468" y1="268" x2="894" y2="268" class="ms-ax-ln" />
        <text x="462" y="272" text-anchor="end" class="ms-ax-lbl">0</text>

        <g v-for="(dbId, di) in NODE_B_IDS" :key="dbId">
          <g v-for="(sc, si) in SCALES" :key="dbId + sc">
            <rect
              :x="492 + di * 136 + si * 32"
              :y="268 - Math.min(204, (matrixMeta.val(dbId, sc) / matrixMeta.bMax) * 204)"
              width="26"
              :height="Math.max(3, Math.min(204, (matrixMeta.val(dbId, sc) / matrixMeta.bMax) * 204))"
              rx="4"
              :fill="SCALE_COLORS[sc]"
              class="ms-bar"
              @mouseenter="hoverInfo = `${dbName(dbId)} ${sc}: ${matrixMeta.val(dbId, sc)}${matrixMeta.unit}`"
              @mouseleave="hoverInfo = ''"
            />
            <text
              :x="505 + di * 136 + si * 32"
              :y="262 - Math.min(204, (matrixMeta.val(dbId, sc) / matrixMeta.bMax) * 204)"
              text-anchor="middle"
              class="ms-val-lbl"
            >
              {{ matrixMetric === 'qps' ? matrixMeta.val(dbId, sc).toFixed(1) : Math.round(matrixMeta.val(dbId, sc)) }}
            </text>
          </g>
          <text :x="537 + di * 136" y="290" text-anchor="middle" class="ms-db-lbl">{{ dbShort(dbId) }}</text>
          <text :x="537 + di * 136" y="306" text-anchor="middle" class="ms-ax-lbl">
            {{ isEn ? '91 routes · 0% err' : '91 页 · 0 错误' }}
          </text>
        </g>
      </svg>
    </div>

    <!-- 2. Optimization Before vs After -->
    <div v-if="show('opt')" class="ms-bc-card">
      <div class="ms-bc-head">
        <div>
          <h4 class="ms-bc-title">
            {{
              isEn
                ? '10M-Row Query Optimization: Before vs After P95 (PostgreSQL 16)'
                : '千万级数据深度优化：优化前后 P95 响应实测对比（PG 16 · 1,007 万行）'
            }}
          </h4>
          <p class="ms-bc-sub">
            {{
              isEn
                ? `Composite indexes in V1__baseline.sql + HighVolumePageHelper two-phase join & COUNT cache. Plus 100k streaming CSV export: ${(benchData.export100k.elapsedMs / 1000).toFixed(2)}s (${Math.round(benchData.export100k.rowsPerSec).toLocaleString()} rows/s, 0 MB heap delta).`
                : `单基线 V1__baseline.sql 复合索引 + HighVolumePageHelper 两阶段延迟关联与大表 COUNT 缓存；10 万行 Keyset 流式导出 ${(benchData.export100k.elapsedMs / 1000).toFixed(2)}s（${Math.round(benchData.export100k.rowsPerSec).toLocaleString()} 行/秒，堆增 0 MB）。`
            }}
          </p>
        </div>
      </div>

      <div class="ms-bc-legend">
        <span><i style="background: var(--ms-before-bar)"></i>{{ isEn ? 'Before P95 (ms)' : '优化前 P95 (ms)' }}</span>
        <span><i style="background: #f9901f"></i>{{ isEn ? 'After P95 (ms)' : '优化后 P95 (ms)' }}</span>
      </div>

      <svg class="ms-bc-svg" viewBox="0 0 920 388" role="img" :aria-label="isEn ? 'Before and after optimization chart' : '优化前后对比图'">
        <g v-for="r in optRows" :key="r.id" :transform="`translate(0, ${12 + r.idx * 46})`">
          <text x="272" y="21" text-anchor="end" class="ms-db-lbl">{{ r.label }}</text>
          <rect x="286" y="4" :width="r.beforeW" height="12" rx="3" class="ms-bar-before" />
          <text :x="294 + r.beforeW" y="14" class="ms-ax-lbl">{{ r.before }} ms</text>
          <rect x="286" y="20" :width="r.afterW" height="12" rx="3" fill="#f9901f" />
          <text :x="294 + r.afterW" y="30" class="ms-val-lbl">{{ r.after }} ms</text>
          <rect x="836" y="7" width="74" height="22" rx="11" class="ms-speed-bg" />
          <text x="873" y="22" text-anchor="middle" class="ms-speed-lbl">{{ r.speedup.toFixed(2) }}x</text>
        </g>
      </svg>
    </div>

    <!-- 3. Concurrency Breakpoint & Spike Recovery -->
    <div v-if="show('breakpoint')" class="ms-bc-card">
      <div class="ms-bc-head">
        <div>
          <h4 class="ms-bc-title">
            {{
              isEn
                ? 'Stepped Concurrency Breakpoints (10 → 200 VUs, 80% Read / 20% Write)'
                : '6 档阶梯并发拐点曲线（10 → 200 VU · 80% 倾斜读 + 20% 真实写）'
            }}
          </h4>
          <p class="ms-bc-sub">
            {{
              isEn
                ? `0.00% HTTP error across all steps on all 5 DBs. Spike test (PG 16 L3): ${benchData.spike.baselineVus}→${benchData.spike.spikeVus} VUs (${benchData.spike.baselineP95Ms}→${benchData.spike.spikeP95Ms} ms), self-healed to ${benchData.spike.recoveryP95Ms} ms in <30s.`
                : `五库全梯度 HTTP 错误率均为 0.00%。突发脉冲（PG 16 L3）：${benchData.spike.baselineVus}→${benchData.spike.spikeVus} VU（P95 ${benchData.spike.baselineP95Ms}→${benchData.spike.spikeP95Ms} ms），30 秒内自愈至 ${benchData.spike.recoveryP95Ms} ms。`
            }}
          </p>
        </div>
        <div class="ms-bc-seg" role="group">
          <button type="button" :class="{ active: bpNode === 'node-a' }" @click="bpNode = 'node-a'">
            {{ isEn ? 'Node A (PG / MySQL)' : 'Node A（PG / MySQL）' }}
          </button>
          <button type="button" :class="{ active: bpNode === 'node-b' }" @click="bpNode = 'node-b'">
            {{ isEn ? 'Node B (Domestic 3)' : 'Node B（国产三库）' }}
          </button>
        </div>
      </div>

      <div class="ms-bc-legend">
        <span v-for="s in bpData.series" :key="s.id">
          <i :style="{ background: s.color }"></i>{{ s.name }} ({{ s.scale }} · {{ isEn ? 'Peak' : '峰值' }}
          {{ s.peakQps }} QPS @ {{ s.peakVus }} VU)
        </span>
      </div>

      <svg class="ms-bc-svg" viewBox="0 0 920 284" role="img" :aria-label="isEn ? 'Concurrency breakpoint curves' : '阶梯并发拐点曲线'">
        <!-- Left: QPS -->
        <rect x="8" y="8" width="440" height="268" rx="10" class="ms-panel-bg" />
        <text x="228" y="30" text-anchor="middle" class="ms-panel-lbl">
          {{ isEn ? 'Throughput QPS vs Concurrency (VU)' : '吞吐量 QPS 随并发 VU 变化' }}
        </text>
        <g v-for="k in 4" :key="'bq-' + k">
          <line :x1="58" :y1="240 - (k * 185) / 4" :x2="418" :y2="240 - (k * 185) / 4" class="ms-grid-ln" />
          <text x="52" :y="244 - (k * 185) / 4" text-anchor="end" class="ms-ax-lbl">
            {{ Math.round((bpData.maxQps * k) / 4) }}
          </text>
        </g>
        <line x1="58" y1="240" x2="418" y2="240" class="ms-ax-ln" />
        <g v-for="(v, i) in bpData.vus" :key="'xvq-' + v">
          <text :x="bpData.xAt(i, 58, 360)" y="258" text-anchor="middle" class="ms-ax-lbl">{{ v }}</text>
        </g>
        <g v-for="s in bpData.series" :key="'lq-' + s.id">
          <polyline fill="none" :stroke="s.color" stroke-width="2.4" :points="s.qpsPts" />
          <circle v-for="pt in s.steps" :key="pt.vus" :cx="pt.qx" :cy="pt.qy" r="3.6" :fill="s.color">
            <title>{{ s.name }} @ {{ pt.vus }} VU: {{ pt.qps }} QPS</title>
          </circle>
        </g>

        <!-- Right: P95 -->
        <rect x="472" y="8" width="440" height="268" rx="10" class="ms-panel-bg" />
        <text x="692" y="30" text-anchor="middle" class="ms-panel-lbl">
          {{ isEn ? 'P95 Latency (ms) vs Concurrency (VU)' : 'P95 延迟（ms）随并发 VU 变化' }}
        </text>
        <g v-for="k in 4" :key="'bp-' + k">
          <line :x1="536" :y1="240 - (k * 185) / 4" :x2="896" :y2="240 - (k * 185) / 4" class="ms-grid-ln" />
          <text x="530" :y="244 - (k * 185) / 4" text-anchor="end" class="ms-ax-lbl">
            {{ Math.round((bpData.maxP95 * k) / 4) }}
          </text>
        </g>
        <line x1="536" y1="240" x2="896" y2="240" class="ms-ax-ln" />
        <g v-for="(v, i) in bpData.vus" :key="'xvp-' + v">
          <text :x="bpData.xAt(i, 536, 360)" y="258" text-anchor="middle" class="ms-ax-lbl">{{ v }}</text>
        </g>
        <g v-for="s in bpData.series" :key="'lp-' + s.id">
          <polyline fill="none" :stroke="s.color" stroke-width="2.4" :points="s.p95Pts" />
          <circle v-for="pt in s.steps" :key="pt.vus" :cx="pt.px" :cy="pt.py" r="3.6" :fill="s.color">
            <title>{{ s.name }} @ {{ pt.vus }} VU: P95 {{ pt.p95Ms }} ms</title>
          </circle>
        </g>
      </svg>
    </div>

    <!-- 4. 103-Route Module Heatmap -->
    <div v-if="show('heatmap')" class="ms-bc-card">
      <div class="ms-bc-head">
        <div>
          <h4 class="ms-bc-title">
            {{
              isEn
                ? 'L3 (10M-Row) Median P95 Heatmap by Business Module × Database'
                : '全系统 103 页按业务模块 × 五大数据库 L3 千万级 P95 中位数热力图'
            }}
          </h4>
          <p class="ms-bc-sub">
            {{
              isEn
                ? 'Product Analytics (12 routes) uses PostgreSQL monthly partitions. Node B latency reflects QEMU TCG ARM64 emulation.'
                : '埋点分析（12 页）使用 PostgreSQL 按月分区表；Node B 毫秒数受 QEMU TCG 软件仿真单核倍率影响。'
            }}
          </p>
        </div>
      </div>

      <div class="ms-hm-wrap">
        <table class="ms-hm-table">
          <thead>
            <tr>
              <th>{{ isEn ? 'Module' : '业务模块' }}</th>
              <th v-for="dbId in DB_IDS" :key="dbId" class="num">
                {{ dbShort(dbId) }}
                <small>{{ NODE_A_IDS.includes(dbId) ? 'Node A' : 'Node B' }}</small>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in heatmapRows" :key="row.mod">
              <td class="ms-hm-mod">
                {{ row.label }} <em>({{ row.count }})</em>
              </td>
              <td v-for="cell in row.cells" :key="cell.dbId" class="num">
                <span :class="['ms-hm-cell', heatTier(cell.val)]">
                  {{ cell.val === null ? (isEn ? 'PG only' : 'PG 专属') : `${cell.val.toFixed(1)} ms` }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 5. Soak Timeline & Chrome L1-L3 -->
    <div v-if="show('soak')" class="ms-bc-card">
      <div class="ms-bc-head">
        <div>
          <h4 class="ms-bc-title">
            {{
              isEn
                ? '10.28-Min Soak Stability (PG 16 L3) & Headless Chrome L1–L3 Warm TTI'
                : '千万级长稳浸泡（10.28 分钟 · PG 16）与无头 Chrome 前端三档实测'
            }}
          </h4>
          <p class="ms-bc-sub">
            {{
              isEn
                ? `${benchData.soak.k6Summary.totalRequests.toLocaleString()} requests @ ${benchData.soak.k6Summary.qps} QPS · P50 ${benchData.soak.k6Summary.p50Ms} ms · Heap sawtooth ${soakChart.minHeap.toFixed(0)}–${soakChart.maxHeapSeen.toFixed(0)} MB (noMemoryLeak=true) · 0 pinned virtual threads.`
                : `累计 ${benchData.soak.k6Summary.totalRequests.toLocaleString()} 次请求（${benchData.soak.k6Summary.qps} QPS · P50 ${benchData.soak.k6Summary.p50Ms} ms）· JVM 堆 ${soakChart.minHeap.toFixed(0)}–${soakChart.maxHeapSeen.toFixed(0)} MB 锯齿稳态回收 · 虚拟线程 Pin 0 次。`
            }}
          </p>
        </div>
      </div>

      <svg class="ms-bc-svg" viewBox="0 0 920 282" role="img" :aria-label="isEn ? 'Soak test and Chrome frontend chart' : '长稳浸泡与前端性能图'">
        <!-- Left: JVM Heap & CPU sawtooth -->
        <rect x="8" y="8" width="496" height="266" rx="10" class="ms-panel-bg" />
        <text x="256" y="29" text-anchor="middle" class="ms-panel-lbl">
          {{ isEn ? 'JVM Heap (MB) & CPU (%) — 39 Samples / 10.28 min' : 'JVM 堆内存（MB）与 CPU（%）· 39 个监控采样点' }}
        </text>
        <rect x="132" y="45" width="12" height="3" rx="1.5" fill="#f9901f" />
        <text x="150" y="50" class="ms-ax-lbl">{{ isEn ? 'JVM Heap (MB)' : 'JVM 堆 (MB)' }}</text>
        <line x1="258" y1="46.5" x2="272" y2="46.5" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 2" />
        <text x="278" y="50" class="ms-ax-lbl">{{ isEn ? 'CPU (0–27%)' : 'CPU 占用 (0–27%)' }}</text>
        <g v-for="k in 4" :key="'sk-' + k">
          <line :x1="56" :y1="242 - (k * 164) / 4" :x2="486" :y2="242 - (k * 164) / 4" class="ms-grid-ln" />
          <text x="50" :y="246 - (k * 164) / 4" text-anchor="end" class="ms-ax-lbl">{{ k * 200 }}</text>
        </g>
        <line x1="56" y1="242" x2="486" y2="242" class="ms-ax-ln" />
        <path :d="soakChart.heapArea" fill="rgba(249, 144, 31, 0.16)" />
        <polyline fill="none" stroke="#f9901f" stroke-width="2.2" :points="soakChart.heapLine" />
        <polyline fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="4 3" :points="soakChart.cpuLine" />
        <text x="56" y="260" class="ms-ax-lbl">0m</text>
        <text x="271" y="260" text-anchor="middle" class="ms-ax-lbl">5m</text>
        <text x="486" y="260" text-anchor="end" class="ms-ax-lbl">10.3m</text>

        <!-- Right: Chrome L1-L3 warm TTI -->
        <rect x="520" y="8" width="392" height="266" rx="10" class="ms-panel-bg" />
        <text x="716" y="29" text-anchor="middle" class="ms-panel-lbl">
          {{ isEn ? 'Headless Chrome Warm Route TTI (6 Heavy Tables)' : '无头 Chrome 6 大表页热切换首屏 TTI' }}
        </text>
        <g v-for="(c, i) in soakChart.chromePages" :key="c.scale" :transform="`translate(544, ${58 + i * 66})`">
          <rect x="0" y="0" width="344" height="50" rx="8" class="ms-chrome-box" />
          <text x="14" y="22" class="ms-db-lbl">
            {{ c.scale }} · {{ isEn ? `Warm ${c.warmMin}–${c.warmMax} ms` : `热切换 ${c.warmMin}–${c.warmMax} ms` }}
          </text>
          <text x="14" y="40" class="ms-ax-lbl">
            {{
              isEn
                ? `Avg ${c.avgWarm} ms · JS Heap <= ${c.heapMb.toFixed(1)} MB · ${c.errors} errors`
                : `均值 ${c.avgWarm} ms · JS Heap <= ${c.heapMb.toFixed(1)} MB · 控制台 0 错`
            }}
          </text>
          <rect x="278" y="14" width="54" height="22" rx="11" class="ms-speed-bg" />
          <text x="305" y="29" text-anchor="middle" class="ms-speed-lbl">{{ c.avgWarm }}ms</text>
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.ms-bc-wrap {
  --ms-before-bar: rgba(120, 120, 130, 0.35);
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 20px 0;
}

.ms-bc-card {
  padding: 18px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.ms-bc-head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ms-bc-title {
  margin: 0 !important;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-bc-sub {
  margin: 4px 0 0 !important;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.ms-bc-seg {
  display: inline-flex;
  padding: 2px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.ms-bc-seg button {
  padding: 4px 10px;
  border: 0;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: transparent;
  cursor: pointer;
}

.ms-bc-seg button.active {
  color: #fff;
  background: var(--vp-c-brand-1);
}

.ms-bc-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  margin-bottom: 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.ms-bc-legend span {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}

.ms-bc-legend i {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.ms-bc-tip {
  margin-left: auto;
  padding: 2px 10px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.ms-bc-svg {
  display: block;
  width: 100%;
  height: auto;
}

.ms-panel-bg {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-divider);
}

.ms-chrome-box {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-divider);
}

.ms-panel-lbl {
  font-size: 12px;
  font-weight: 600;
  fill: var(--vp-c-text-1);
}

.ms-grid-ln {
  stroke: var(--vp-c-divider);
  stroke-dasharray: 2 3;
  opacity: 0.7;
}

.ms-ax-ln {
  stroke: var(--vp-c-border);
}

.ms-ax-lbl {
  font-size: 10.5px;
  fill: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}

.ms-db-lbl {
  font-size: 11.5px;
  font-weight: 600;
  fill: var(--vp-c-text-1);
}

.ms-val-lbl {
  font-size: 10.5px;
  font-weight: 600;
  fill: var(--vp-c-text-1);
  font-variant-numeric: tabular-nums;
}

.ms-bar {
  cursor: pointer;
  transition: opacity 0.15s;
}

.ms-bar:hover {
  opacity: 0.85;
}

.ms-bar-before {
  fill: var(--ms-before-bar);
}

.ms-speed-bg {
  fill: var(--vp-c-brand-soft);
  stroke: var(--vp-c-brand-1);
  stroke-opacity: 0.45;
}

.ms-speed-lbl {
  font-size: 11px;
  font-weight: 700;
  fill: var(--vp-c-brand-1);
  font-variant-numeric: tabular-nums;
}

/* Heatmap table */
.ms-hm-wrap {
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.ms-hm-table {
  display: table !important;
  width: 100%;
  margin: 0 !important;
  border-collapse: collapse;
  font-size: 12.5px;
}

.ms-hm-table th,
.ms-hm-table td {
  padding: 7px 10px;
  border-bottom: 1px solid var(--vp-c-divider);
  white-space: nowrap;
}

.ms-hm-table th {
  background: var(--vp-c-bg-soft);
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-hm-table th small {
  display: block;
  font-size: 10px;
  font-weight: 400;
  color: var(--vp-c-text-3);
}

.ms-hm-table th.num,
.ms-hm-table td.num {
  text-align: center;
}

.ms-hm-mod {
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.ms-hm-mod em {
  font-style: normal;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.ms-hm-cell {
  display: inline-block;
  min-width: 78px;
  padding: 2px 8px;
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.ms-hm-cell.is-good {
  color: #166534;
  background: rgba(34, 197, 94, 0.16);
}

.ms-hm-cell.is-ok {
  color: #075985;
  background: rgba(56, 189, 248, 0.16);
}

.ms-hm-cell.is-warn {
  color: #92400e;
  background: rgba(245, 158, 11, 0.18);
}

.ms-hm-cell.is-slow {
  color: #991b1b;
  background: rgba(239, 68, 68, 0.16);
}

.ms-hm-cell.is-na {
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  font-weight: 500;
}
</style>

<style>
.dark .ms-bc-wrap .ms-hm-cell.is-good {
  color: #86efac;
  background: rgba(34, 197, 94, 0.22);
}

.dark .ms-bc-wrap .ms-hm-cell.is-ok {
  color: #7dd3fc;
  background: rgba(56, 189, 248, 0.22);
}

.dark .ms-bc-wrap .ms-hm-cell.is-warn {
  color: #fcd34d;
  background: rgba(245, 158, 11, 0.24);
}

.dark .ms-bc-wrap .ms-hm-cell.is-slow {
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.24);
}
</style>
