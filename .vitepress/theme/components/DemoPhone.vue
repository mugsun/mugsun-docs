<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import { encodeQrSvg } from './qr-svg'

const LIVE_DEMO_ORIGIN = 'https://docs.mugsun.com'
const DEMO_THEME_STORAGE_KEY = 'ms-demo-theme'

const { frontmatter, page, lang, isDark } = useData()
const isEn = computed(() => (lang.value || '').toLowerCase().startsWith('en'))
const t = computed(() =>
  isEn.value
    ? {
        openPreview: 'Open the uni-app x (ms-ui) preview',
        preview: 'Preview',
        demo: 'uni-app x (ms-ui) component demo',
        toolbar: 'Preview toolbar',
        toLight: 'Switch phone preview to light mode',
        toDark: 'Switch phone preview to dark mode',
        qrcode: 'Scan QR code on mobile',
        qrTitle: 'Scan on your phone',
        qrLocalHint: 'Using live demo URL for local preview',
        copyLink: 'Copy link',
        copied: 'Copied',
        landscape: 'Switch to landscape',
        portrait: 'Switch to portrait',
        newWindow: 'Open in a new window',
        collapse: 'Collapse',
        close: 'Close',
        demoTitle: 'Demo',
        entry: 'H5 demo',
        openH5: 'Open H5 demo',
        sub: 'Full interaction on the demo page',
      }
    : {
        openPreview: '打开 uni-app x（ms-ui）预览',
        preview: '预览',
        demo: 'uni-app x（ms-ui）组件演示',
        toolbar: '预览工具栏',
        toLight: '切换手机预览为浅色模式',
        toDark: '切换手机预览为深色模式',
        qrcode: '手机扫码真机预览',
        qrTitle: '手机扫码体验当前组件',
        qrLocalHint: '本地预览时已自动指向线上演示地址',
        copyLink: '复制链接',
        copied: '已复制',
        landscape: '切换横屏',
        portrait: '切换竖屏',
        newWindow: '在新窗口打开',
        collapse: '收起',
        close: '关闭',
        demoTitle: '演示',
        entry: 'H5 演示入口',
        openH5: '打开 H5 演示',
        sub: '完整交互请在演示页中查看',
      },
)

type Orientation = 'portrait' | 'landscape'

const collapsed = ref(false)
const closed = ref(false)
const orientation = ref<Orientation>('portrait')
const phoneThemeOverride = ref<'light' | 'dark' | null>(null)
const qrOpen = ref(false)
const linkCopied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const phoneDark = computed(() =>
  phoneThemeOverride.value === null
    ? isDark.value
    : phoneThemeOverride.value === 'dark',
)

const demoPath = computed(() => {
  const raw = frontmatter.value.demo
  if (typeof raw !== 'string' || !raw.trim()) return ''
  return raw.trim().replace(/^\//, '')
})

const show = computed(() => Boolean(demoPath.value) && !closed.value)

/** HBuilderX web export under public/demo/; hash = uni-app x page path. */
const iframeSrc = computed(() => {
  if (!demoPath.value) return ''
  return `${withBase('/demo/index.html')}#/${demoPath.value}`
})

const isLocalHost = computed(() => {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0'
})

/** Phone-reachable URL encoded into the QR popover. */
const shareUrl = computed(() => {
  if (!demoPath.value) return ''
  const pathWithHash = `${withBase('/demo/index.html')}#/${demoPath.value}`
  if (typeof window === 'undefined' || isLocalHost.value) {
    return `${LIVE_DEMO_ORIGIN}${pathWithHash}`
  }
  return `${window.location.origin}${pathWithHash}`
})

const qrSvg = computed(() => (qrOpen.value && shareUrl.value ? encodeQrSvg(shareUrl.value) : null))

watch(
  () => page.value.relativePath,
  () => {
    collapsed.value = false
    closed.value = false
    orientation.value = 'portrait'
    qrOpen.value = false
  },
)

watch(isDark, () => {
  phoneThemeOverride.value = null
})

function togglePhoneTheme() {
  phoneThemeOverride.value = phoneDark.value ? 'light' : 'dark'
}

function toggleQr() {
  qrOpen.value = !qrOpen.value
}

async function copyShareUrl() {
  if (!shareUrl.value || typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    linkCopied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      linkCopied.value = false
    }, 1800)
  } catch {
    // clipboard unavailable — ignore
  }
}

function toggleOrientation() {
  orientation.value = orientation.value === 'portrait' ? 'landscape' : 'portrait'
  qrOpen.value = false
}

function collapse() {
  collapsed.value = true
  qrOpen.value = false
}

function expand() {
  collapsed.value = false
  closed.value = false
}

function closePanel() {
  closed.value = true
  collapsed.value = false
  qrOpen.value = false
}

/** Same-origin /demo/ — hide scrollbars and sync light/dark theme live. */
const iframeRef = ref<HTMLIFrameElement | null>(null)
const phoneRootRef = ref<HTMLElement | null>(null)
let iframeObserver: MutationObserver | null = null
let syncTimers: ReturnType<typeof setTimeout>[] = []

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

function buildThemeOverrideCss(dark: boolean): string {
  if (dark) {
    return `
html, body, #app, uni-app, uni-page, uni-page-wrapper, uni-page-body {
  background-color: #0d0d10 !important;
  color-scheme: dark;
}
.uni-page-head {
  background-color: #16161a !important;
  color: #f4f4f5 !important;
  border-bottom: 1px solid #26262c !important;
}
.uni-page-head .uni-page-head__title,
.uni-page-head .uni-btn-icon {
  color: #f4f4f5 !important;
}
.uni-page-head svg path {
  fill: #f4f4f5 !important;
}
`
  }
  return `
html, body, #app, uni-app, uni-page, uni-page-wrapper, uni-page-body {
  background-color: #f5f6f8 !important;
  color-scheme: light;
}
.uni-page-head {
  background-color: #ffffff !important;
  color: #18181b !important;
  border-bottom: 1px solid #eceef2 !important;
}
.uni-page-head .uni-page-head__title,
.uni-page-head .uni-btn-icon {
  color: #18181b !important;
}
.uni-page-head svg path {
  fill: #18181b !important;
}
`
}

function persistDemoTheme(dark: boolean) {
  if (typeof window === 'undefined') return
  try {
    // Match uni-app x web uni.setStorageSync format so newly mounted pages boot in the right theme.
    window.localStorage.setItem(
      DEMO_THEME_STORAGE_KEY,
      JSON.stringify({ type: 'string', data: dark ? 'dark' : 'light' }),
    )
  } catch {
    // storage blocked — ignore
  }
}

function applyIframeThemeAndChrome() {
  const dark = phoneDark.value
  persistDemoTheme(dark)
  const iframe = iframeRef.value
  if (!iframe) return
  try {
    const doc = iframe.contentDocument
    if (!doc?.documentElement) return

    let sbStyle = doc.getElementById('ms-demo-hide-scrollbar') as HTMLStyleElement | null
    if (!sbStyle) {
      sbStyle = doc.createElement('style')
      sbStyle.id = 'ms-demo-hide-scrollbar'
      ;(doc.head || doc.documentElement).appendChild(sbStyle)
    }
    if (sbStyle.textContent !== HIDE_SCROLLBAR_CSS) {
      sbStyle.textContent = HIDE_SCROLLBAR_CSS
    }

    let themeStyle = doc.getElementById('ms-demo-theme-override') as HTMLStyleElement | null
    if (!themeStyle) {
      themeStyle = doc.createElement('style')
      themeStyle.id = 'ms-demo-theme-override'
      ;(doc.head || doc.documentElement).appendChild(themeStyle)
    }
    const nextCss = buildThemeOverrideCss(dark)
    if (themeStyle.textContent !== nextCss) {
      themeStyle.textContent = nextCss
    }

    if (doc.documentElement.classList.contains('ms-theme-dark') !== dark) {
      doc.documentElement.classList.toggle('ms-theme-dark', dark)
    }
    if (doc.body && doc.body.classList.contains('ms-theme-dark') !== dark) {
      doc.body.classList.toggle('ms-theme-dark', dark)
    }
    const targets = doc.querySelectorAll(
      '.demo-page, .scene-page, .home-page, uni-page-body > *, .uni-page-body > *',
    )
    targets.forEach((el) => {
      if (el.classList.contains('ms-theme-dark') !== dark) {
        el.classList.toggle('ms-theme-dark', dark)
      }
    })
  } catch {
    // cross-origin or not ready — ignore
  }
}

function attachIframeObserver() {
  iframeObserver?.disconnect()
  iframeObserver = null
  const iframe = iframeRef.value
  if (!iframe) return
  try {
    const doc = iframe.contentDocument
    if (!doc?.body) return
    iframeObserver = new MutationObserver(() => {
      applyIframeThemeAndChrome()
    })
    iframeObserver.observe(doc.body, { childList: true, subtree: true })
  } catch {
    // ignore
  }
}

function clearSyncTimers() {
  for (const id of syncTimers) clearTimeout(id)
  syncTimers = []
}

function scheduleIframeSync() {
  if (typeof window === 'undefined') return
  clearSyncTimers()
  applyIframeThemeAndChrome()
  for (const delay of [60, 200, 480]) {
    syncTimers.push(setTimeout(applyIframeThemeAndChrome, delay))
  }
}

function onIframeLoad() {
  scheduleIframeSync()
  attachIframeObserver()
}

watch(
  phoneDark,
  (dark) => {
    persistDemoTheme(dark)
    scheduleIframeSync()
  },
  { immediate: true },
)

watch(iframeSrc, () => {
  // Hash-only navigations may not re-fire load; re-sync after render ticks.
  scheduleIframeSync()
})

function onDocumentClick(event: MouseEvent) {
  if (!qrOpen.value) return
  const root = phoneRootRef.value
  if (root && !root.contains(event.target as Node)) {
    qrOpen.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && qrOpen.value) {
    qrOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
  iframeObserver?.disconnect()
  clearSyncTimers()
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <ClientOnly>
    <!-- FAB when panel collapsed or closed on a demo page -->
    <button
      v-if="demoPath && (collapsed || closed)"
      type="button"
      class="ms-demo-fab"
      :title="t.openPreview"
      :aria-label="t.openPreview"
      @click="expand"
    >
      <svg class="ms-demo-fab__icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="6" y="2" width="12" height="20" rx="2.5" />
        <line x1="11" y1="18" x2="13" y2="18" />
      </svg>
      <span class="ms-demo-fab__label">{{ t.preview }}</span>
    </button>

    <aside
      v-if="show && !collapsed"
      ref="phoneRootRef"
      class="ms-demo-phone"
      :class="[
        `ms-demo-phone--${orientation}`,
        phoneDark ? 'ms-demo-phone--dark' : 'ms-demo-phone--light',
      ]"
      :aria-label="t.demo"
    >
      <div class="ms-demo-phone__toolbar">
        <div class="ms-demo-phone__toolbar-left">
          <span class="ms-demo-phone__brand">ms-ui</span>
          <span class="ms-demo-phone__hint">H5</span>
        </div>
        <div class="ms-demo-phone__toolbar-right" role="toolbar" :aria-label="t.toolbar">
          <button
            type="button"
            class="ms-demo-phone__tool"
            :title="phoneDark ? t.toLight : t.toDark"
            :aria-label="phoneDark ? t.toLight : t.toDark"
            @click="togglePhoneTheme"
          >
            <!-- Sun (when dark) / Moon (when light) -->
            <svg v-if="phoneDark" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
            <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
            </svg>
          </button>

          <button
            type="button"
            class="ms-demo-phone__tool"
            :class="{ 'ms-demo-phone__tool--active': qrOpen }"
            :title="t.qrcode"
            :aria-label="t.qrcode"
            :aria-expanded="qrOpen.toString()"
            @click.stop="toggleQr"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 14h3v3h-3zM20 14v3M14 20h6" />
            </svg>
          </button>

          <button
            type="button"
            class="ms-demo-phone__tool"
            :title="orientation === 'portrait' ? t.landscape : t.portrait"
            :aria-label="orientation === 'portrait' ? t.landscape : t.portrait"
            :aria-pressed="(orientation === 'landscape').toString()"
            @click="toggleOrientation"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect v-if="orientation === 'portrait'" x="3" y="6" width="18" height="12" rx="2" />
              <rect v-else x="6" y="3" width="12" height="18" rx="2" />
            </svg>
          </button>

          <a
            class="ms-demo-phone__tool"
            :href="iframeSrc"
            target="_blank"
            rel="noopener noreferrer"
            :title="t.newWindow"
            :aria-label="t.newWindow"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
            </svg>
          </a>

          <button
            type="button"
            class="ms-demo-phone__tool"
            :title="t.collapse"
            :aria-label="t.collapse"
            @click="collapse"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>

          <button
            type="button"
            class="ms-demo-phone__tool ms-demo-phone__tool--danger"
            :title="t.close"
            :aria-label="t.close"
            @click="closePanel"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Offline SVG QR code popover -->
      <div v-if="qrOpen && qrSvg" class="ms-demo-qr" role="dialog" :aria-label="t.qrTitle" @click.stop>
        <div class="ms-demo-qr__title">{{ t.qrTitle }}</div>
        <div class="ms-demo-qr__box">
          <svg
            class="ms-demo-qr__svg"
            :viewBox="qrSvg.viewBox"
            width="164"
            height="164"
            shape-rendering="crispEdges"
            role="img"
            :aria-label="shareUrl"
          >
            <rect width="100%" height="100%" fill="#ffffff" />
            <path :d="qrSvg.path" fill="#111111" />
          </svg>
        </div>
        <p v-if="isLocalHost" class="ms-demo-qr__hint">{{ t.qrLocalHint }}</p>
        <div class="ms-demo-qr__footer">
          <span class="ms-demo-qr__url" :title="shareUrl">{{ shareUrl }}</span>
          <button type="button" class="ms-demo-qr__copy" @click="copyShareUrl">
            {{ linkCopied ? t.copied : t.copyLink }}
          </button>
        </div>
      </div>

      <div class="ms-demo-phone__bezel">
        <div class="ms-demo-phone__notch" aria-hidden="true" />
        <iframe
          ref="iframeRef"
          class="ms-demo-phone__frame"
          :src="iframeSrc"
          :title="`${t.demoTitle} ${demoPath}`"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          @load="onIframeLoad"
        />
      </div>
    </aside>

    <!-- ≤960px: bottom bar linking to the full H5 demo (no iframe) -->
    <nav v-if="demoPath" class="ms-demo-mobile-bar" :aria-label="t.entry">
      <a
        class="ms-demo-mobile-bar__cta"
        :href="iframeSrc"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="t.openH5"
      >{{ t.openH5 }}</a>
      <span class="ms-demo-mobile-bar__sub">{{ t.sub }}</span>
    </nav>
  </ClientOnly>
</template>
