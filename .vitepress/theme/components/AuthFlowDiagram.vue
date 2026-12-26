<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const t = computed(() =>
  isEn.value
    ? {
        aria: 'Mugsun 1.0.0 end-to-end authentication, MFA, rotating refresh token and WebSocket ticket flow',
        title: 'End-to-End 1.0.0 Authentication, MFA & Session Lifecycle',
        sub: 'Every stage enforces fail-closed guards with SM2 login payload encryption and SM3+SM2 audit trail.',
        steps: [
          {
            no: '01',
            tag: 'CAPTCHA',
            title: 'Behavioral Captcha',
            detail: 'Slider / Word / Icon / Jigsaw / Rotate · Error codes 40010–40016 · Redis one-time token & UA/IP bind',
            tone: 'edge',
          },
          {
            no: '02',
            tag: 'PASSWORD',
            title: 'Bounded Argon2id & Lock',
            detail: 'KdfBoundedPasswordEncoder · Semaphore(clamp(2×CPU, 2, 16)), 2s → HTTP 503 · Auto-upgrades legacy BCrypt · LoginLockService',
            tone: 'auth',
          },
          {
            no: '03',
            tag: 'MFA',
            title: 'RFC 6238 TOTP MFA',
            detail: 'TotpService · SysUserMfa.secret stored via SM4-GCM · 10 Argon2id recovery codes · Redis anti-replay step key',
            tone: 'crypto',
          },
          {
            no: '04',
            tag: 'SESSION',
            title: 'Sa-Token + Rotating Refresh',
            detail: 'Access token 7200s (header-only) + 30d rotating POST /auth/refresh · 60s grace & token-family theft revocation',
            tone: 'auth',
          },
          {
            no: '05',
            tag: 'REALTIME & KICK',
            title: 'One-Time WS Ticket & Kickout',
            detail: 'POST /auth/ws-ticket (300s TTL) → ws://.../ws/message?ticket=... · AuthTokenListener revokes refresh & closes WS',
            tone: 'gate',
          },
        ],
        foot: 'Transport & Audit: login password encrypted with SM2 on the wire; every sign-in, MFA check, refresh rotation and kickout appends to the SM3+SM2 tamper-evident audit chain.',
      }
    : {
        aria: 'mugsun 1.0.0 端到端认证、双因子 MFA、双令牌轮换与 WebSocket 换票链路图',
        title: '端到端 1.0.0 认证、双因子与会话全链路',
        sub: '登录口令经 SM2 传输加密，全链路执行默认拒绝守卫并写入 SM3+SM2 审计哈希链。',
        steps: [
          {
            no: '01',
            tag: '验证码',
            title: '行为拼图验证码',
            detail: '滑块 / 旋转 / 文字点选 / 图标点选 / 拼图 5 题型 · 错误码 40010–40016 · Redis 一次性校验与 UA/IP 绑定',
            tone: 'edge',
          },
          {
            no: '02',
            tag: '口令校验',
            title: '并发受限 Argon2id 与锁定',
            detail: 'KdfBoundedPasswordEncoder · 公平信号量（2s 超时返 503）· 自动升级旧 BCrypt · LoginLockService 防爆破',
            tone: 'auth',
          },
          {
            no: '03',
            tag: '双因子',
            title: 'RFC 6238 TOTP MFA',
            detail: 'TotpService · 密钥经 SM4-GCM 落库 · 10 组 Argon2id 恢复码 · Redis 防时间步重放',
            tone: 'crypto',
          },
          {
            no: '04',
            tag: '双令牌',
            title: 'Sa-Token + 刷新令牌轮换',
            detail: '短效 Access（7200s，仅 Header）+ 30 天轮换 POST /auth/refresh · 60s 宽限与盗用整族吊销',
            tone: 'auth',
          },
          {
            no: '05',
            tag: '长连与强退',
            title: '一次性 WS 换票与会话强退',
            detail: 'POST /auth/ws-ticket（300s 有效）→ ws://.../ws/message?ticket=... · AuthTokenListener 同步吊销刷新令牌并断开 WS',
            tone: 'gate',
          },
        ],
        foot: '传输与留痕：前端登录口令走 SM2 密文传输；每次登录、双因子校验、令牌轮换与在线强退均写入 SM3+SM2 防篡改审计哈希链。',
      },
)
</script>

<template>
  <div class="ms-af-diag" role="img" :aria-label="t.aria">
    <div class="ms-af-head">
      <strong>{{ t.title }}</strong>
      <span>{{ t.sub }}</span>
    </div>

    <ol class="ms-af-list">
      <li v-for="(s, idx) in t.steps" :key="s.no" class="ms-af-step" :class="`is-${s.tone}`">
        <div class="ms-af-rail" aria-hidden="true">
          <span class="ms-af-no">{{ s.no }}</span>
          <span v-if="idx < t.steps.length - 1" class="ms-af-line"></span>
        </div>
        <div class="ms-af-body">
          <div class="ms-af-top">
            <span class="ms-af-tag">{{ s.tag }}</span>
            <strong>{{ s.title }}</strong>
          </div>
          <p class="ms-af-detail">{{ s.detail }}</p>
        </div>
      </li>
    </ol>

    <div class="ms-af-foot">{{ t.foot }}</div>
  </div>
</template>

<style scoped>
.ms-af-diag {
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

.ms-af-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.ms-af-head strong {
  font-size: 15.5px;
  color: var(--vp-c-text-1);
}

.ms-af-head span {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.ms-af-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

.ms-af-step {
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 12px;
  margin: 0 !important;
}

.ms-af-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.ms-af-no {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 700;
  color: #9a3412;
  flex: none;
}

.ms-af-line {
  width: 1.5px;
  flex: 1;
  min-height: 14px;
  margin: 4px 0;
  background: var(--vp-c-divider);
}

.ms-af-body {
  margin-bottom: 10px;
  padding: 11px 14px;
  border: 1px solid var(--vp-c-divider);
  border-left-width: 3px;
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.ms-af-step:last-child .ms-af-body {
  margin-bottom: 0;
}

.ms-af-step.is-edge .ms-af-body {
  border-left-color: #0284c7;
}

.ms-af-step.is-auth .ms-af-body {
  border-left-color: #ea580c;
}

.ms-af-step.is-crypto .ms-af-body {
  border-left-color: #7c3aed;
}

.ms-af-step.is-gate .ms-af-body {
  border-left-color: #15803d;
}

.ms-af-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.ms-af-tag {
  padding: 1px 7px;
  border-radius: 4px;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: #9a3412;
  background: var(--vp-c-brand-soft);
}

.ms-af-top strong {
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.ms-af-detail {
  margin: 5px 0 0 !important;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.ms-af-foot {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
</style>

<style>
.dark .ms-af-diag .ms-af-no,
.dark .ms-af-diag .ms-af-tag {
  color: #f4a261;
}
.dark .ms-af-diag .ms-af-step.is-edge .ms-af-body {
  border-left-color: #38bdf8;
}
.dark .ms-af-diag .ms-af-step.is-auth .ms-af-body {
  border-left-color: #f9901f;
}
.dark .ms-af-diag .ms-af-step.is-crypto .ms-af-body {
  border-left-color: #a78bfa;
}
.dark .ms-af-diag .ms-af-step.is-gate .ms-af-body {
  border-left-color: #4ade80;
}
</style>
