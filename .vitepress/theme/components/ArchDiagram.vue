<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const t = computed(() =>
  isEn.value
    ? {
        aria: 'Mugsun 1.0.0 full-stack platform architecture diagram',
        clientsTitle: 'CLIENTS & INTEGRATIONS',
        clients: [
          { name: 'mugsun-pc', note: 'Vue 3 · Element Plus · 103 Pages', via: '/api · SM2/SM4' },
          { name: 'ms-ui / mugsun-app', note: 'uni-app x · 151 Components', via: 'App / MP / H5' },
          { name: '@mugsun/track-web', note: 'Browser SDK · rrweb Replay', via: '/track/collect' },
          { name: 'Open Platform & MCP', note: 'OAuth2 · API Key · AI MCP', via: '/open · /api/mcp' },
        ],
        bootHead: 'mugsun-boot 1.0.0',
        bootSub: 'Single executable JAR · Spring Boot 4.1 · JDK 21 · Built on mugsun-core 1.0.0 (BOM + 16 Starters)',
        optional: 'optional',
        modules: [
          { name: 'boot-core', note: 'Auth · RBAC · 3-Mode Tenant · Warm-Flow · Codegen · Audit Chain' },
          { name: 'boot-track', note: 'Event ingest · Funnel · Retention · Session Replay', optional: true },
          { name: 'boot-gis', note: 'PostGIS / JTS · Vector Tiles · 2D/3D Scenes', optional: true },
          { name: 'boot-ai', note: 'Spring AI 2.0 · RAG KB · Flow · MCP Server', optional: true },
        ],
        storesTitle: 'DATA, CACHE & INFRASTRUCTURE',
        stores: [
          {
            name: '7-Database Engine Layer',
            badge: '5 Live 10M-Row + 2 Dialect',
            note: 'PG 16 · MySQL 8.4 · openGauss · DM8 · KingbaseES (+ Oracle · SQL Server)',
          },
          {
            name: 'Redis 7',
            badge: 'Cache & Session',
            note: 'Sa-Token sessions · JetCache L2 · Bucket4j rate limit · COUNT cache',
          },
          {
            name: 'Storage & Scheduling',
            badge: '8 OSS + PowerJob',
            note: 'Local · MinIO · RustFS · Aliyun/Tencent/Huawei/Qiniu/S3 · PowerJob 5',
          },
        ],
      }
    : {
        aria: 'mugsun 1.0.0 全栈平台架构图',
        clientsTitle: '接入端与生态集成',
        clients: [
          { name: 'mugsun-pc', note: 'Vue 3 · Element Plus · 103 页', via: '/api · 国密传输' },
          { name: 'ms-ui / mugsun-app', note: 'uni-app x · 151 个组件', via: 'App / 小程序 / H5' },
          { name: '@mugsun/track-web', note: '埋点 SDK · rrweb 会话回放', via: '/track/collect' },
          { name: '开放平台与 MCP', note: 'OAuth2 · API Key · AI MCP', via: '/open · /api/mcp' },
        ],
        bootHead: 'mugsun-boot 1.0.0',
        bootSub: '单个可执行 JAR · Spring Boot 4.1 · JDK 21 · 基于 mugsun-core 1.0.0（BOM + 16 Starters）',
        optional: '可选',
        modules: [
          { name: 'boot-core', note: '鉴权 · RBAC · 三模式租户 · 工作流 · 代码生成 · 审计链' },
          { name: 'boot-track', note: '事件采集 · 漏斗留存 · 会话回放', optional: true },
          { name: 'boot-gis', note: 'PostGIS / JTS · 矢量瓦片 · 二三维地图', optional: true },
          { name: 'boot-ai', note: 'Spring AI 2.0 · 知识库 · 编排 · MCP', optional: true },
        ],
        storesTitle: '数据存储与基础设施',
        stores: [
          {
            name: '7 大数据库方言层',
            badge: '5 库千万级实测 + 2 方言',
            note: 'PG 16 · MySQL 8.4 · openGauss · 达梦 DM8 · 金仓（另含 Oracle · SQL Server）',
          },
          {
            name: 'Redis 7',
            badge: '会话与缓存',
            note: 'Sa-Token 会话 · JetCache 多级缓存 · Bucket4j 限流 · 大表 COUNT 缓存',
          },
          {
            name: '对象存储与调度',
            badge: '8 种存储 + PowerJob',
            note: '本地 · MinIO · RustFS · 阿里/腾讯/华为/七牛/S3 · PowerJob 分布式任务',
          },
        ],
      },
)
</script>

<template>
  <div class="ms-arch ms-arch--v2" role="img" :aria-label="t.aria">
    <div class="ms-arch__kicker">{{ t.clientsTitle }}</div>
    <div class="ms-arch__row ms-arch__row--4">
      <div v-for="c in t.clients" :key="c.name" class="ms-arch__node">
        <span class="ms-arch__name">{{ c.name }}</span>
        <span class="ms-arch__note">{{ c.note }}</span>
        <span class="ms-arch__via ms-arch__via--always">{{ c.via }}</span>
      </div>
    </div>

    <svg class="ms-arch__svg-wires" viewBox="0 0 800 36" preserveAspectRatio="none" aria-hidden="true">
      <path d="M100 0 V18 H700 V0 M300 0 V18 M500 0 V18 M400 18 V32" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M394 26 L400 33 L406 26" fill="none" stroke="currentColor" stroke-width="1.5" />
    </svg>

    <div class="ms-arch__boot">
      <div class="ms-arch__boot-head">
        <strong>{{ t.bootHead }}</strong>
        <span>{{ t.bootSub }}</span>
      </div>
      <div class="ms-arch__row ms-arch__row--modules">
        <div
          v-for="m in t.modules"
          :key="m.name"
          class="ms-arch__node"
          :class="{ 'is-optional': m.optional }"
        >
          <span class="ms-arch__name">
            {{ m.name }}
            <span v-if="m.optional" class="ms-arch__tag">{{ t.optional }}</span>
          </span>
          <span class="ms-arch__note">{{ m.note }}</span>
        </div>
      </div>
    </div>

    <svg class="ms-arch__svg-wires" viewBox="0 0 800 36" preserveAspectRatio="none" aria-hidden="true">
      <path d="M400 0 V18 M134 18 H666 M134 18 V32 M400 18 V32 M666 18 V32" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M128 26 L134 33 L140 26 M394 26 L400 33 L406 26 M660 26 L666 33 L672 26" fill="none" stroke="currentColor" stroke-width="1.5" />
    </svg>

    <div class="ms-arch__kicker">{{ t.storesTitle }}</div>
    <div class="ms-arch__row ms-arch__row--3">
      <div v-for="s in t.stores" :key="s.name" class="ms-arch__node">
        <span class="ms-arch__name">
          {{ s.name }}
          <span class="ms-arch__badge">{{ s.badge }}</span>
        </span>
        <span class="ms-arch__note">{{ s.note }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ms-arch--v2 .ms-arch__kicker {
  margin-bottom: 10px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--vp-c-text-3);
}

.ms-arch__row--4,
.ms-arch__row--3 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

.ms-arch--v2 .ms-arch__row--modules .ms-arch__node {
  padding: 10px 10px;
}

.ms-arch--v2 .ms-arch__row--modules .ms-arch__name {
  font-size: 12.5px;
  gap: 4px 5px;
  flex-wrap: nowrap;
  white-space: nowrap;
}

.ms-arch--v2 .ms-arch__row--modules .ms-arch__tag {
  padding: 0 5px;
  font-size: 10px;
  line-height: 16px;
}

.ms-arch--v2 .ms-arch__row--3 .ms-arch__name {
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
}

.ms-arch__via--always {
  display: inline-block !important;
  margin-top: 6px;
}

.ms-arch__badge {
  padding: 1px 7px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.ms-arch__svg-wires {
  display: block;
  width: 100%;
  height: 36px;
  color: var(--vp-c-text-3);
}

@media (min-width: 720px) {
  .ms-arch__row--4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .ms-arch__row--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
