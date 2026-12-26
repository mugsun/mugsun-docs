<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const t = computed(() =>
  isEn.value
    ? {
        aria: 'Multi-tenant 3-mode isolation and DataScope SQL predicate interception flow',
        title: 'Multi-Tenant (3 Modes) & @DataScope SQL Interception Flow',
        step1: '01 · Request & Identity',
        step1Title: 'Sa-Token + TenantContext',
        step1Note: 'Resolve user, role, dept, and tenantId; TenantTaskDecorator propagates context into async / virtual threads.',
        step2: '02 · TenantDataSourceRegistry (3 Isolation Modes)',
        modes: [
          {
            code: 'DEFAULT · ROW',
            name: 'Shared DB & Table',
            detail: 'Auto-inject WHERE tenant_id = ?',
          },
          {
            code: 'MODE 2 · SCHEMA',
            name: 'Dedicated Schema',
            detail: 'ISOLATION_SCHEMA=2 · dialect connectionInitSql',
          },
          {
            code: 'MODE 1 · DATABASE',
            name: 'Dedicated Database',
            detail: 'ISOLATION_DATABASE=1 · isolated DataSource pool',
          },
        ],
        step3: '03 · MugsunDataScopeDialect (@DataScope + sys_api_scope)',
        rules: ['ALL (All Rows)', 'DEPT (Own Dept)', 'DEPT_AND_CHILD', 'SELF (Own Rows)', 'CUSTOM_DEPT', 'CUSTOM_SQL'],
        step4: '04 · Fail-Closed Execution',
        step4Note: 'Missing tenant or invalid scope fails closed; TenantPackageModules gates menu/API, TenantCredentialPurger wipes deleted tenant secrets.',
      }
    : {
        aria: '多租户三模式隔离与 DataScope 行级 SQL 拦截流程图',
        title: '多租户（三模式隔离）与 @DataScope 行级 SQL 拦截链路',
        step1: '01 · 请求进入与身份解析',
        step1Title: 'Sa-Token 会话 + TenantContext 租户上下文',
        step1Note: '解析用户、角色、部门与 tenantId；TenantTaskDecorator 自动向异步与虚拟线程透传上下文。',
        step2: '02 · TenantDataSourceRegistry（三种租户隔离模式）',
        modes: [
          {
            code: '默认 · 行级隔离',
            name: '共享库共享表',
            detail: 'MyBatis-Flex 自动注入 WHERE tenant_id = ?',
          },
          {
            code: '模式 2 · 独立 Schema',
            name: '共享库独立 Schema',
            detail: 'ISOLATION_SCHEMA=2 · 按方言下发 connectionInitSql',
          },
          {
            code: '模式 1 · 独立数据库',
            name: '物理独立库',
            detail: 'ISOLATION_DATABASE=1 · 动态路由独立连接池',
          },
        ],
        step3: '03 · MugsunDataScopeDialect（@DataScope + sys_api_scope 六种范围）',
        rules: ['全部数据 (ALL)', '本部门 (DEPT)', '本部门及子部门', '仅本人 (SELF)', '自定义部门', '自定义 SQL'],
        step4: '04 · 默认拒绝（Fail-Closed）执行与清理',
        step4Note: '缺失租户上下文或越权范围直接拒绝；TenantPackageModules 控制套餐模块，TenantCredentialPurger 删租户同步清凭据。',
      },
)
</script>

<template>
  <div class="ms-td-diag" role="img" :aria-label="t.aria">
    <div class="ms-td-title">{{ t.title }}</div>

    <div class="ms-td-box">
      <div class="ms-td-kicker">{{ t.step1 }}</div>
      <div class="ms-td-head">{{ t.step1Title }}</div>
      <div class="ms-td-note">{{ t.step1Note }}</div>
    </div>

    <div class="ms-td-wire" aria-hidden="true"><span>↓</span></div>

    <div class="ms-td-box is-accent">
      <div class="ms-td-kicker">{{ t.step2 }}</div>
      <div class="ms-td-modes">
        <div v-for="m in t.modes" :key="m.code" class="ms-td-mode">
          <span class="ms-td-code">{{ m.code }}</span>
          <strong>{{ m.name }}</strong>
          <code>{{ m.detail }}</code>
        </div>
      </div>
    </div>

    <div class="ms-td-wire" aria-hidden="true"><span>↓</span></div>

    <div class="ms-td-box">
      <div class="ms-td-kicker">{{ t.step3 }}</div>
      <div class="ms-td-rules">
        <span v-for="r in t.rules" :key="r">{{ r }}</span>
      </div>
    </div>

    <div class="ms-td-wire" aria-hidden="true"><span>↓</span></div>

    <div class="ms-td-box is-end">
      <div class="ms-td-kicker">{{ t.step4 }}</div>
      <div class="ms-td-note">{{ t.step4Note }}</div>
    </div>
  </div>
</template>

<style scoped>
.ms-td-diag {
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

.ms-td-title {
  margin-bottom: 14px;
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-td-box {
  padding: 13px 15px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.ms-td-box.is-accent {
  border-color: rgba(var(--ms-glow, 204, 96, 36), 0.55);
}

.ms-td-box.is-end {
  border-style: dashed;
}

.ms-td-kicker {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.ms-td-head {
  margin-top: 3px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-td-note {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.ms-td-wire {
  display: flex;
  justify-content: center;
  padding: 4px 0;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.ms-td-modes {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-top: 10px;
}

.ms-td-mode {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.ms-td-code {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.ms-td-mode strong {
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.ms-td-mode code {
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.ms-td-rules {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 8px;
}

.ms-td-rules span {
  padding: 3px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: var(--vp-c-text-1);
}

@media (min-width: 720px) {
  .ms-td-modes {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
