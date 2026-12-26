<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const t = computed(() =>
  isEn.value
    ? {
        aria: 'Mugsun Track 1.0.0 self-hosted analytics pipeline from browser SDK to six analytics engines',
        title: 'Self-Hosted Product Analytics Pipeline (@mugsun/track-web 1.0.0)',
        sub: 'Zero third-party SaaS — privacy-first collection, idempotent ingest, isolated database, and six built-in views.',
        stages: [
          {
            no: '01',
            name: 'Browser SDK',
            badge: './core <= 8 KB · ./replay <= 6 KB',
            points: [
              '4 entry points (., ./core, ./vue, ./replay lazy rrweb)',
              'maskAllInputs: true default · URL redaction · DNT/GPC',
              'IndexedDB offline queue + sendBeacon on page unload',
            ],
          },
          {
            no: '02',
            name: 'Ingest & Dedup',
            badge: 'POST /track/collect',
            points: [
              'app_key auth + remote sampling/masking policy sync',
              'event_id idempotent dedup & CLS × 1000 normalization',
              'tracker.selfCheck() + 19-code Integration Health checks',
            ],
          },
          {
            no: '03',
            name: 'Isolated Storage',
            badge: 'mugsun_track DB',
            points: [
              'Separated from business DB (zero OLTP contention)',
              'PostgreSQL monthly partitions (T1__baseline + T4 index)',
              'MySQL 8 single-baseline T1__baseline.sql supported',
            ],
          },
        ],
        enginesTitle: '04 · SIX BUILT-IN ANALYTICS VIEWS (MUGSUN-PC)',
        engines: [
          { name: 'Overview & Live', note: 'PV / UV / Sessions / Active online' },
          { name: 'Funnel & Retention', note: 'Multi-step conversion & N-day cohorts' },
          { name: 'Session Replay', note: 'rrweb timeline with masked inputs' },
          { name: 'Errors & Vitals', note: 'Sourcemap stack restore + Web Vitals' },
          { name: 'Spatial Behavior', note: 'Geo coordinates & region heatmaps' },
          { name: 'Ask Data (AI)', note: 'Natural-language intent to analytics API' },
        ],
      }
    : {
        aria: 'mugsun 1.0.0 自托管埋点全链路：浏览器 SDK 到六大分析视图',
        title: '自托管埋点数据全链路（@mugsun/track-web 1.0.0）',
        sub: '零第三方 SaaS 外传——默认隐私遮罩、幂等入库、独立埋点库与六大内置分析视图。',
        stages: [
          {
            no: '01',
            name: '浏览器 SDK 采集',
            badge: './core <= 8 KB · ./replay <= 6 KB',
            points: [
              '4 个入口（. / ./core / ./vue / ./replay 懒加载 rrweb）',
              '默认 maskAllInputs: true · URL 脱敏 · 遵循 DNT/GPC',
              'IndexedDB 离线缓存 + 页面卸载 sendBeacon 补发',
            ],
          },
          {
            no: '02',
            name: '接入校验与幂等落库',
            badge: 'POST /track/collect',
            points: [
              'app_key 校验与后台采样、遮罩策略自动合并',
              'event_id 幂等去重 · Web Vitals CLS 千分位换算',
              'tracker.selfCheck() 与 19 项接入健康诊断码',
            ],
          },
          {
            no: '03',
            name: '独立埋点数据库',
            badge: 'mugsun_track 独立库',
            points: [
              '与主业务库物理隔离，高并发上报不抢业务连接池',
              'PostgreSQL 主推：按月分区表（T1__baseline + T4 索引）',
              '同时提供 MySQL 8 单基线 T1__baseline.sql',
            ],
          },
        ],
        enginesTitle: '04 · 管理后台内置六大分析视图',
        engines: [
          { name: '概览与实时', note: 'PV / UV / 会话 / 5 分钟在线' },
          { name: '漏斗与留存', note: '多步转化率与次日/周留存队列' },
          { name: '会话回放', note: 'rrweb 操作录像与默认脱敏回放' },
          { name: '报错与性能', note: 'Sourcemap 还原堆栈 + Web Vitals' },
          { name: '空间行为', note: '坐标热力图与行政区转化分布' },
          { name: 'AI 问数据', note: '中文自然语言意图转分析接口查询' },
        ],
      },
)
</script>

<template>
  <div class="ms-tp-diag" role="img" :aria-label="t.aria">
    <div class="ms-tp-head">
      <strong>{{ t.title }}</strong>
      <span>{{ t.sub }}</span>
    </div>

    <div class="ms-tp-stages">
      <div v-for="st in t.stages" :key="st.no" class="ms-tp-stage">
        <div class="ms-tp-stage-h">
          <span class="ms-tp-no">{{ st.no }}</span>
          <strong>{{ st.name }}</strong>
        </div>
        <code class="ms-tp-badge">{{ st.badge }}</code>
        <ul class="ms-tp-pts">
          <li v-for="pt in st.points" :key="pt">{{ pt }}</li>
        </ul>
      </div>
    </div>

    <div class="ms-tp-wire" aria-hidden="true"><span>↓</span></div>

    <div class="ms-tp-kicker">{{ t.enginesTitle }}</div>
    <div class="ms-tp-engines">
      <div v-for="eng in t.engines" :key="eng.name" class="ms-tp-eng">
        <strong>{{ eng.name }}</strong>
        <span>{{ eng.note }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ms-tp-diag {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--ms-panel-line, var(--vp-c-divider));
  border-radius: 12px;
  background-color: var(--vp-c-bg-soft);
  background-image:
    linear-gradient(to right, var(--ms-grid, rgba(128, 128, 128, 0.05)) 1px, transparent 1px),
    linear-gradient(to bottom, var(--ms-grid, rgba(128, 128, 128, 0.05)) 1px, transparent 1px);
  background-size: 28px 28px;
}

.ms-tp-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.ms-tp-head strong {
  font-size: 15.5px;
  color: var(--vp-c-text-1);
}

.ms-tp-head span {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.ms-tp-stages {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

@media (min-width: 720px) {
  .ms-tp-stages {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.ms-tp-stage {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 13px 14px;
  border: 1px solid var(--vp-c-divider);
  border-top: 2.5px solid #ea580c;
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.ms-tp-stage-h {
  display: flex;
  gap: 8px;
  align-items: center;
}

.ms-tp-no {
  padding: 1px 6px;
  border-radius: 4px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  color: #9a3412;
  background: var(--vp-c-brand-soft);
}

.ms-tp-stage-h strong {
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.ms-tp-badge {
  align-self: flex-start;
  padding: 1px 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  font-size: 11px;
  color: var(--vp-c-text-2);
}

.ms-tp-pts {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 2px 0 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

.ms-tp-pts li {
  position: relative;
  margin: 0 !important;
  padding-left: 11px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.ms-tp-pts li::before {
  content: '·';
  position: absolute;
  left: 0;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.ms-tp-wire {
  display: flex;
  justify-content: center;
  padding: 6px 0;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.ms-tp-kicker {
  margin-bottom: 8px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #9a3412;
}

.ms-tp-engines {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

@media (min-width: 720px) {
  .ms-tp-engines {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.ms-tp-eng {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.ms-tp-eng strong {
  font-size: 13px;
  color: var(--vp-c-text-1);
}

.ms-tp-eng span {
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}
</style>

<style>
.dark .ms-tp-diag .ms-tp-stage {
  border-top-color: #f9901f;
}
.dark .ms-tp-diag .ms-tp-no,
.dark .ms-tp-diag .ms-tp-kicker {
  color: #f4a261;
}
</style>
