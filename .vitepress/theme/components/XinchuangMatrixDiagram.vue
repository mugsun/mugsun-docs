<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const t = computed(() =>
  isEn.value
    ? {
        aria: 'Mugsun 1.0.0 Xinchuang ARM64 stack and 7-database dialect matrix',
        title: 'Xinchuang Stack & 7-Database Single-Baseline Dialect Matrix',
        stack: [
          { k: 'OS & CPU', v: 'openEuler 24.03 LTS · aarch64 (ARM64) & x86_64' },
          { k: 'Runtime', v: 'OpenJDK 25 LTS / BiSheng JDK · Spring Boot 4.1' },
          { k: 'Crypto', v: 'GM/T SM2 · SM3 Blind Index · SM4-GCM · Audit Chain' },
          { k: 'Schema', v: 'Single-Baseline V1__baseline.sql × SqlDialect' },
        ],
        tier1Head: 'TIER 1 · LIVE 10M-ROW BENCHMARKED (5 DATABASES)',
        tier1NodeA: [
          { name: 'PostgreSQL 16', flag: 'default', tables: '112 tables · 103 routes', note: 'Primary · PostGIS + pgvector · Node A P50 19.99 ms' },
          { name: 'MySQL 8.4', flag: '-Pmysql', tables: '108 tables · 91 routes', note: 'Permanent CI Smoke 90/90 · Node A P50 22.84 ms' },
        ],
        tier1NodeB: [
          { name: 'openGauss 6.0', flag: 'opengauss-jdbc + gsql', tables: '107 tables · 91 routes', note: 'Node B ARM64 openEuler · 10.07M rows 0% err' },
          { name: 'Dameng DM8', flag: '-Pdameng', tables: '108 tables · 91 routes', note: 'Node B ARM64 openEuler · Flyway auto · 0% err' },
          { name: 'KingbaseES V9', flag: '-Pkingbase', tables: '107 tables · 91 routes', note: 'Node B ARM64 openEuler · PG mode · 0% err' },
        ],
        tier2Head: 'TIER 2 · COMPLETE SINGLE-BASELINE DDL + RUNTIME DIALECT (2 DATABASES)',
        tier2: [
          { name: 'Oracle 23c (19c+)', flag: '-Poracle', tables: '109 tables', note: 'Functional unique indexes · NULL-safe empty string · Static CI guarded' },
          { name: 'SQL Server 2022', flag: '-Psqlserver', tables: '109 tables', note: 'Filtered unique indexes · NVARCHAR · GO batches · Static CI guarded' },
        ],
        boundary:
          'Honest boundary: PostGIS and pgvector are PostgreSQL-only. On other engines, GIS falls back to app-layer JTS/GeographicLib and AI KB uses keyword or external Milvus; Track recommends PG or MySQL 8.',
      }
    : {
        aria: 'mugsun 1.0.0 信创 ARM64 技术栈与 7 大数据库分级矩阵图',
        title: '信创全栈与 7 大数据库单基线方言分级矩阵',
        stack: [
          { k: '系统与芯片', v: 'openEuler 24.03 LTS · aarch64 (ARM64) 与 x86_64' },
          { k: '运行时', v: 'OpenJDK 25 LTS / 毕昇 JDK · Spring Boot 4.1' },
          { k: '国密合规', v: 'SM2 传输验签 · SM3 盲索引与审计链 · SM4-GCM 落库' },
          { k: '迁移基线', v: '六方言单基线 V1__baseline.sql × SqlDialect 抽象' },
        ],
        tier1Head: '第一梯队 · 千万级真实压测与运行验证（5 大数据库）',
        tier1NodeA: [
          { name: 'PostgreSQL 16', flag: '默认主库', tables: '112 张表 · 103 页', note: '含 PostGIS + pgvector · Node A L3 P50 19.99 ms' },
          { name: 'MySQL 8.4', flag: '-Pmysql', tables: '108 张表 · 91 页', note: '常驻 CI 冒烟 90/90 · Node A L3 P50 22.84 ms' },
        ],
        tier1NodeB: [
          { name: 'openGauss 6.0', flag: 'opengauss-jdbc + gsql', tables: '107 张表 · 91 页', note: 'Node B ARM64 openEuler · 千万行 0 错误' },
          { name: '达梦 DM8', flag: '-Pdameng', tables: '108 张表 · 91 页', note: 'Node B ARM64 openEuler · Flyway 自动迁移' },
          { name: '金仓 KingbaseES V9', flag: '-Pkingbase', tables: '107 张表 · 91 页', note: 'Node B ARM64 openEuler · PG 兼容模式' },
        ],
        tier2Head: '第二梯队 · 完整单基线 Flyway DDL + 驱动与方言适配（2 大商业库）',
        tier2: [
          { name: 'Oracle 23c (19c+)', flag: '-Poracle', tables: '109 张表', note: '函数唯一索引 · 空串即 NULL 守卫 · 静态门禁全绿（待千万级实测）' },
          { name: 'SQL Server 2022', flag: '-Psqlserver', tables: '109 张表', note: '筛选唯一索引 · NVARCHAR · GO 分批 · 静态门禁全绿（待千万级实测）' },
        ],
        boundary:
          '功能边界说明：PostGIS 空间索引与 pgvector 向量检索为 PostgreSQL 专属；其他库自动降级为应用层 JTS/GeographicLib（GIS）与关键词或外置 Milvus（AI 知识库），埋点推荐 PG 或 MySQL 8。',
      },
)
</script>

<template>
  <div class="ms-xc-diag" role="img" :aria-label="t.aria">
    <div class="ms-xc-title">{{ t.title }}</div>

    <div class="ms-xc-stack">
      <div v-for="s in t.stack" :key="s.k" class="ms-xc-pill">
        <span>{{ s.k }}</span>
        <strong>{{ s.v }}</strong>
      </div>
    </div>

    <div class="ms-xc-tier">
      <div class="ms-xc-kicker is-t1">{{ t.tier1Head }}</div>
      <div class="ms-xc-grid2">
        <div v-for="db in t.tier1NodeA" :key="db.name" class="ms-xc-db is-verified">
          <div class="ms-xc-db-top">
            <strong>{{ db.name }}</strong>
            <code>{{ db.flag }}</code>
          </div>
          <div class="ms-xc-tables">{{ db.tables }}</div>
          <div class="ms-xc-note">{{ db.note }}</div>
        </div>
      </div>
      <div class="ms-xc-grid3">
        <div v-for="db in t.tier1NodeB" :key="db.name" class="ms-xc-db is-verified">
          <div class="ms-xc-db-top">
            <strong>{{ db.name }}</strong>
            <code>{{ db.flag }}</code>
          </div>
          <div class="ms-xc-tables">{{ db.tables }}</div>
          <div class="ms-xc-note">{{ db.note }}</div>
        </div>
      </div>
    </div>

    <div class="ms-xc-tier">
      <div class="ms-xc-kicker">{{ t.tier2Head }}</div>
      <div class="ms-xc-grid2">
        <div v-for="db in t.tier2" :key="db.name" class="ms-xc-db">
          <div class="ms-xc-db-top">
            <strong>{{ db.name }}</strong>
            <code>{{ db.flag }}</code>
          </div>
          <div class="ms-xc-tables">{{ db.tables }}</div>
          <div class="ms-xc-note">{{ db.note }}</div>
        </div>
      </div>
    </div>

    <div class="ms-xc-foot">{{ t.boundary }}</div>
  </div>
</template>

<style scoped>
.ms-xc-diag {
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

.ms-xc-title {
  margin-bottom: 14px;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-xc-stack {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  margin-bottom: 16px;
}

@media (min-width: 560px) {
  .ms-xc-stack {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.ms-xc-pill {
  padding: 9px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.ms-xc-pill span {
  display: block;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.ms-xc-pill strong {
  display: block;
  margin-top: 2px;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.ms-xc-tier + .ms-xc-tier {
  margin-top: 14px;
}

.ms-xc-kicker {
  margin-bottom: 8px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-2);
}

.ms-xc-kicker.is-t1 {
  color: var(--vp-c-brand-1);
}

.ms-xc-grid3 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-top: 10px;
}

.ms-xc-grid2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

@media (min-width: 600px) {
  .ms-xc-grid2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .ms-xc-grid3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.ms-xc-db {
  padding: 11px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.ms-xc-db.is-verified {
  border-color: rgba(var(--ms-glow, 204, 96, 36), 0.45);
}

.ms-xc-db-top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  justify-content: space-between;
}

.ms-xc-grid3 .ms-xc-db-top {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.ms-xc-db-top strong {
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.ms-xc-db-top code {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #9a3412;
  background: var(--vp-c-brand-soft);
}

.ms-xc-tables {
  margin-top: 5px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.ms-xc-note {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}

.ms-xc-foot {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
</style>

<style>
.dark .ms-xc-diag .ms-xc-db-top code {
  color: #f4a261;
}
</style>
