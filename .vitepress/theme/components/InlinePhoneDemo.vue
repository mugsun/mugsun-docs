<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import { encodeQrSvg } from './qr-svg'

const LIVE_DEMO_ORIGIN = 'https://mugsun.com'
const DEMO_THEME_STORAGE_KEY = 'ms-demo-theme'

const props = withDefaults(
  defineProps<{
    compact?: boolean
    darkOverride?: boolean | null
    initialRoute?: string
  }>(),
  {
    compact: false,
    darkOverride: null,
    initialRoute: 'pages/index/index',
  },
)

const { lang, isDark } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))

const presets = computed(() =>
  isEn.value
    ? [
        { label: 'Home', path: 'pages/index/index', note: '140 main components · 9 scenes' },
        { label: 'Button', path: 'pages/demo/basic/button', note: 'Themes, variants, sizes & loading' },
        { label: 'Form', path: 'pages/demo/form/form', note: 'Validation, inputs & submit bar' },
        { label: 'Chart', path: 'pages/demo/media/chart', note: 'Line, bar, pie & radar charts' },
        { label: 'Settings', path: 'pages/scene/settings', note: 'Real enterprise scene template' },
      ]
    : [
        { label: '演示首页', path: 'pages/index/index', note: '140 个主组件 · 9 套场景' },
        { label: 'Button 按钮', path: 'pages/demo/basic/button', note: '主题色、描边、尺寸与加载态' },
        { label: 'Form 表单', path: 'pages/demo/form/form', note: '表单校验、输入控件与提交栏' },
        { label: 'Chart 图表', path: 'pages/demo/media/chart', note: '折线、柱状、饼图与雷达图' },
        { label: '设置场景', path: 'pages/scene/settings', note: '完整账号安全与主题切换场景页' },
      ],
)

const activePath = ref(props.initialRoute)
const localDark = ref<boolean | null>(null)
const qrOpen = ref(false)
const iframeRef = ref<HTMLIFrameElement | null>(null)
let iframeObserver: MutationObserver | null = null
let syncTimers: ReturnType<typeof setTimeout>[] = []

const phoneDark = computed(() => {
  if (props.darkOverride !== null && props.darkOverride !== undefined) return props.darkOverride
  if (localDark.value !== null) return localDark.value
  return isDark.value
})

const iframeSrc = computed(() => `${withBase('/demo/index.html')}#/${activePath.value}`)

const shareUrl = computed(() => {
  const rel = `${withBase('/demo/index.html')}#/${activePath.value}`
  if (typeof window === 'undefined') return `${LIVE_DEMO_ORIGIN}${rel}`
  const host = window.location.hostname
  if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') {
    return `${LIVE_DEMO_ORIGIN}${rel}`
  }
  return `${window.location.origin}${rel}`
})

const qrSvg = computed(() => (qrOpen.value ? encodeQrSvg(shareUrl.value) : null))

const activePreset = computed(
  () => presets.value.find((p) => p.path === activePath.value) || presets.value[0],
)

const HIDE_SCROLLBAR_CSS = `
html, body, #app,
uni-app, uni-page, uni-page-wrapper, uni-page-body,
.uni-scroll-view, .uni-scroll-view-content {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
*::-webkit-scrollbar {
  width: 0 !important;
  height: 0 !important;
  display: none !important;
  background: transparent !important;
}
`

function buildThemeCss(dark: boolean): string {
  return dark
    ? `
html, body, #app, uni-app, uni-page, uni-page-wrapper, uni-page-body {
  background-color: #0d0d10 !important;
  color-scheme: dark;
}
.uni-page-head {
  background-color: #16161a !important;
  color: #f4f4f5 !important;
  border-bottom: 1px solid #26262c !important;
}
.uni-page-head .uni-page-head__title, .uni-page-head .uni-btn-icon { color: #f4f4f5 !important; }
.uni-page-head svg path { fill: #f4f4f5 !important; }
`
    : `
html, body, #app, uni-app, uni-page, uni-page-wrapper, uni-page-body {
  background-color: #f5f6f8 !important;
  color-scheme: light;
}
.uni-page-head {
  background-color: #ffffff !important;
  color: #18181b !important;
  border-bottom: 1px solid #eceef2 !important;
}
.uni-page-head .uni-page-head__title, .uni-page-head .uni-btn-icon { color: #18181b !important; }
.uni-page-head svg path { fill: #18181b !important; }
`
}

function applyTheme() {
  const dark = phoneDark.value
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        DEMO_THEME_STORAGE_KEY,
        JSON.stringify({ type: 'string', data: dark ? 'dark' : 'light' }),
      )
    } catch {
      // ignore
    }
  }
  const iframe = iframeRef.value
  if (!iframe) return
  try {
    const doc = iframe.contentDocument
    if (!doc?.documentElement) return

    let sb = doc.getElementById('ms-demo-hide-scrollbar') as HTMLStyleElement | null
    if (!sb) {
      sb = doc.createElement('style')
      sb.id = 'ms-demo-hide-scrollbar'
      ;(doc.head || doc.documentElement).appendChild(sb)
    }
    if (sb.textContent !== HIDE_SCROLLBAR_CSS) sb.textContent = HIDE_SCROLLBAR_CSS

    let th = doc.getElementById('ms-demo-theme-override') as HTMLStyleElement | null
    if (!th) {
      th = doc.createElement('style')
      th.id = 'ms-demo-theme-override'
      ;(doc.head || doc.documentElement).appendChild(th)
    }
    const css = buildThemeCss(dark)
    if (th.textContent !== css) th.textContent = css

    if (doc.documentElement.classList.contains('ms-theme-dark') !== dark) {
      doc.documentElement.classList.toggle('ms-theme-dark', dark)
    }
    if (doc.body && doc.body.classList.contains('ms-theme-dark') !== dark) {
      doc.body.classList.toggle('ms-theme-dark', dark)
    }
    doc
      .querySelectorAll('.demo-page, .scene-page, .home-page, uni-page-body > *, .uni-page-body > *')
      .forEach((el) => {
        if (el.classList.contains('ms-theme-dark') !== dark) el.classList.toggle('ms-theme-dark', dark)
      })
  } catch {
    // ignore
  }
}

function clearTimers() {
  for (const id of syncTimers) clearTimeout(id)
  syncTimers = []
}

function scheduleSync() {
  if (typeof window === 'undefined') return
  clearTimers()
  applyTheme()
  for (const ms of [80, 220, 520]) syncTimers.push(setTimeout(applyTheme, ms))
}

function onLoad() {
  scheduleSync()
  iframeObserver?.disconnect()
  try {
    const doc = iframeRef.value?.contentDocument
    if (doc?.body) {
      iframeObserver = new MutationObserver(() => applyTheme())
      iframeObserver.observe(doc.body, { childList: true, subtree: true })
    }
  } catch {
    // ignore
  }
}

watch(phoneDark, () => scheduleSync())
watch(activePath, () => scheduleSync())
watch(isDark, () => {
  localDark.value = null
})

onBeforeUnmount(() => {
  iframeObserver?.disconnect()
  clearTimers()
})
</script>

<template>
  <ClientOnly>
    <div class="ms-ipd" :class="{ 'is-compact': compact, 'is-dark': phoneDark }">
      <div class="ms-ipd-side">
        <div class="ms-ipd-eyebrow">ms-ui · H5 LIVE PREVIEW</div>
        <h4 v-if="!compact" class="ms-ipd-title">
          {{ isEn ? 'Interact with ms-ui directly in your browser' : '在浏览器里直接操作 ms-ui 组件' }}
        </h4>
        <p class="ms-ipd-lead">
          {{
            isEn
              ? 'ms-ui v1.1.6 has 151 public components (140 main components + 8 companion subcomponents + 3 compatibility components). The H5 home screen counts only the 140 main components. Explore 9 scenes or switch themes.'
              : 'ms-ui v1.1.6 收录 151 个公开组件（140 个主组件 + 8 个伴生子组件 + 3 个兼容组件）。H5 首页只统计主组件，另可体验 9 套场景和深浅色主题。'
          }}
        </p>

        <div class="ms-ipd-presets" role="tablist" :aria-label="isEn ? 'Demo pages' : '演示页面切换'">
          <button
            v-for="p in presets"
            :key="p.path"
            type="button"
            role="tab"
            :aria-selected="activePath === p.path"
            :class="['ms-ipd-pill', { active: activePath === p.path }]"
            @click="activePath = p.path"
          >
            {{ p.label }}
          </button>
        </div>

        <p class="ms-ipd-note">{{ activePreset.note }}</p>

        <div class="ms-ipd-actions">
          <button
            v-if="darkOverride === null || darkOverride === undefined"
            type="button"
            class="ms-ipd-btn"
            @click="localDark = !phoneDark"
          >
            {{ phoneDark ? (isEn ? 'Light theme' : '切浅色') : isEn ? 'Dark theme' : '切深色' }}
          </button>
          <button type="button" class="ms-ipd-btn" @click="qrOpen = !qrOpen">
            {{ isEn ? 'Mobile QR' : '手机扫码' }}
          </button>
          <a class="ms-ipd-btn is-primary" :href="iframeSrc" target="_blank" rel="noopener noreferrer">
            {{ isEn ? 'Open full H5 ↗' : '新窗口打开 H5 ↗' }}
          </a>
        </div>

        <div v-if="qrOpen && qrSvg" class="ms-ipd-qr">
          <svg :viewBox="qrSvg.viewBox" width="124" height="124" shape-rendering="crispEdges" role="img" :aria-label="shareUrl">
            <rect width="100%" height="100%" fill="#ffffff" />
            <path :d="qrSvg.path" fill="#111111" />
          </svg>
          <span>{{ isEn ? 'Scan on your phone' : '手机扫码体验当前页' }}</span>
        </div>
      </div>

      <div class="ms-ipd-stage">
        <div class="ms-ipd-bezel">
          <iframe
            ref="iframeRef"
            class="ms-ipd-frame"
            :src="iframeSrc"
            :title="isEn ? 'ms-ui interactive H5 preview' : 'ms-ui 实时 H5 演示'"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            @load="onLoad"
          />
        </div>
      </div>
    </div>
  </ClientOnly>
</template>

<style scoped>
.ms-ipd {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: center;
  margin: 24px 0;
  padding: 22px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}

.ms-ipd.is-compact {
  grid-template-columns: minmax(0, 1fr) 292px;
  gap: 20px;
  height: 100%;
  margin: 0;
  padding: 18px 24px;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.ms-ipd-eyebrow {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--vp-c-brand-1);
}

.ms-ipd-title {
  margin: 6px 0 0 !important;
  font-size: 19px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.ms-ipd-lead {
  margin: 8px 0 0 !important;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.ms-ipd-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 14px;
}

.ms-ipd-pill {
  padding: 5px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s,
    color 0.15s;
}

.ms-ipd-pill:hover {
  border-color: var(--vp-c-brand-1);
}

.ms-ipd-pill.active {
  border-color: var(--vp-button-brand-bg);
  background: var(--vp-button-brand-bg);
  color: #fff;
}

.ms-ipd-note {
  margin: 10px 0 0 !important;
  font-size: 12.5px;
  color: var(--vp-c-text-3);
}

.ms-ipd-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.ms-ipd-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1) !important;
  font-size: 12.5px;
  font-weight: 500;
  text-decoration: none !important;
  cursor: pointer;
}

.ms-ipd-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1) !important;
}

.ms-ipd-btn.is-primary {
  border-color: var(--vp-button-brand-bg);
  background: var(--vp-button-brand-bg);
  color: #fff !important;
}

.ms-ipd-qr {
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  margin-top: 14px;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}

.ms-ipd-stage {
  display: flex;
  justify-content: center;
  height: 100%;
  align-items: center;
}

.ms-ipd-bezel {
  width: 332px;
  height: 620px;
  border: 6px solid #1c1c21;
  border-radius: 28px;
  overflow: hidden;
  background: #f5f6f8;
  box-shadow: 0 22px 50px -22px rgba(0, 0, 0, 0.45);
}

.ms-ipd.is-dark .ms-ipd-bezel {
  background: #0d0d10;
  border-color: #2c2c34;
}

.ms-ipd.is-compact .ms-ipd-bezel {
  width: 282px;
  height: 100%;
  max-height: 492px;
  border-width: 5px;
  border-radius: 24px;
}

.ms-ipd-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}

@media (max-width: 860px) {
  .ms-ipd,
  .ms-ipd.is-compact {
    grid-template-columns: minmax(0, 1fr);
    padding: 16px;
  }

  .ms-ipd-bezel,
  .ms-ipd.is-compact .ms-ipd-bezel {
    width: min(340px, 100%);
    height: 540px;
    max-height: none;
  }
}
</style>
