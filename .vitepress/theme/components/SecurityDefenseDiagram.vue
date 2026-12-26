<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const t = computed(() =>
  isEn.value
    ? {
        aria: 'Mugsun 1.0.0 4-layer security defense-in-depth and engineering quality gates',
        title: '4-Layer Security Defense-in-Depth & Verification Gates',
        sub: 'Strictly GM/T cryptography (SM2 / SM3 / SM4-GCM, zero AES-GCM), fail-closed isolation, and automated CI security gates.',
        layers: [
          {
            no: '01',
            name: 'Edge & Request Guard',
            tone: 'edge',
            items: [
              'Non-root Nginx (uid=101) + CSP E2E',
              'Bucket4j API Rate Limit',
              'Behavioral Puzzle Captcha',
              'OutboundUrlValidator SSRF Guard',
              'ProdHardeningGuard Fail-Closed',
            ],
          },
          {
            no: '02',
            name: 'Identity, RBAC & Isolation',
            tone: 'auth',
            items: [
              'Sa-Token 1.46 Session & Kick',
              'Bounded Argon2id (BCrypt compat)',
              'RFC 6238 TOTP MFA + LoginLock',
              '6-Rule @DataScope SQL Guard',
              '3-Mode Multi-Tenant Isolation',
            ],
          },
          {
            no: '03',
            name: 'GM/T Data Cryptography',
            tone: 'crypto',
            items: [
              'SM2 Transport & Audit Signature',
              'SM4-GCM All Encrypted Columns',
              'SM4-GCM API Payload Encryption',
              'HMAC-SM3 Blind Index (phone / id_card)',
              'Sm4KeyMigrationTool & Self-Check',
            ],
          },
          {
            no: '04',
            name: 'Audit Chain & Quality Gates',
            tone: 'gate',
            items: [
              'SM3+SM2 Tamper-Evident Audit Chain',
              'MLPS 2.0 Level 3 Live Self-Check',
              'PITest 100% (13 Security Classes)',
              'StrykerJS 90% · SpotBugs + FindSecBugs',
              'Trivy 0 Critical · SBOM · Sigstore · 103 E2E',
            ],
          },
        ],
      }
    : {
        aria: 'mugsun 1.0.0 四层纵深安全防御与工程质量门禁图',
        title: '四层纵深安全防御与自动化工程门禁',
        sub: '全链路国密合规（SM2 / SM3 / SM4-GCM，非 AES-GCM）、默认拒绝隔离与供应链零信任门禁。',
        layers: [
          {
            no: '01',
            name: '边界与请求防护',
            tone: 'edge',
            items: [
              '非 root Nginx（uid=101）+ CSP E2E',
              'Bucket4j 接口限流防刷',
              '行为拼图验证码（40010–40016）',
              'OutboundUrlValidator SSRF 拦截',
              'ProdHardeningGuard 生产启动守卫',
            ],
          },
          {
            no: '02',
            name: '认证、权限与隔离',
            tone: 'auth',
            items: [
              'Sa-Token 1.46 会话管理与强退',
              '并发受限 Argon2id（兼容旧 BCrypt）',
              'RFC 6238 TOTP 双因子 + 登录锁定',
              '6 档 @DataScope 行级数据权限',
              '行级 / 独立 Schema / 独立库三模式租户',
            ],
          },
          {
            no: '03',
            name: '国密数据加解密',
            tone: 'crypto',
            items: [
              'SM2 登录口令传输与审计验签',
              'SM4-GCM 全量落库敏感列加密',
              'SM4-GCM 接口载荷传输加密',
              'HMAC-SM3 盲索引（手机/身份证检索）',
              'Sm4KeyMigrationTool 密钥轮换与自检',
            ],
          },
          {
            no: '04',
            name: '审计链与 CI 门禁',
            tone: 'gate',
            items: [
              'SM3+SM2 防篡改操作审计哈希链',
              '等保 2.0 三级实时合规自检',
              'PITest 100% 变异测试（13 个核心安全类）',
              'StrykerJS 90% · SpotBugs + FindSecBugs',
              'Trivy 0 严重漏洞 · SBOM · Sigstore · 103 E2E',
            ],
          },
        ],
      },
)
</script>

<template>
  <div class="ms-sec-diag" role="img" :aria-label="t.aria">
    <div class="ms-sec-head">
      <strong>{{ t.title }}</strong>
      <span>{{ t.sub }}</span>
    </div>

    <div class="ms-sec-layers">
      <div v-for="(layer, idx) in t.layers" :key="layer.no" class="ms-sec-layer" :class="`is-${layer.tone}`">
        <div class="ms-sec-layer-h">
          <span class="ms-sec-no">{{ layer.no }}</span>
          <span class="ms-sec-name">{{ layer.name }}</span>
          <span v-if="idx < t.layers.length - 1" class="ms-sec-arrow" aria-hidden="true">↓</span>
        </div>
        <ul class="ms-sec-pills">
          <li v-for="item in layer.items" :key="item">{{ item }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ms-sec-diag {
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

.ms-sec-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.ms-sec-head strong {
  font-size: 15.5px;
  color: var(--vp-c-text-1);
}

.ms-sec-head span {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.ms-sec-layers {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ms-sec-layer {
  padding: 13px 15px;
  border: 1px solid var(--vp-c-divider);
  border-left-width: 3px;
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.ms-sec-layer.is-edge {
  border-left-color: #38bdf8;
}

.ms-sec-layer.is-auth {
  border-left-color: #f9901f;
}

.ms-sec-layer.is-crypto {
  border-left-color: #a78bfa;
}

.ms-sec-layer.is-gate {
  border-left-color: #22c55e;
}

.ms-sec-layer-h {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.ms-sec-no {
  padding: 1px 7px;
  border-radius: 5px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.ms-sec-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-sec-arrow {
  margin-left: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.ms-sec-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

.ms-sec-pills li {
  margin: 0 !important;
  padding: 3px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  font-size: 12px;
  line-height: 18px;
  color: var(--vp-c-text-1);
}
</style>
