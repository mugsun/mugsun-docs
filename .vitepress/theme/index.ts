import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { defineComponent, h } from 'vue'
import ArchDiagram from './components/ArchDiagram.vue'
import AuthFlowDiagram from './components/AuthFlowDiagram.vue'
import BenchmarkCharts from './components/BenchmarkCharts.vue'
import BenchmarkExplorer from './components/BenchmarkExplorer.vue'
import DemoPhone from './components/DemoPhone.vue'
import ErrorLookup from './components/ErrorLookup.vue'
import HomeBenchBand from './components/HomeBenchBand.vue'
import HomeLanding from './components/HomeLanding.vue'
import IconCatalog from './components/IconCatalog.vue'
import InlinePhoneDemo from './components/InlinePhoneDemo.vue'
import MsIcon from './components/MsIcon.vue'
import SecurityDefenseDiagram from './components/SecurityDefenseDiagram.vue'
import TenantDataScopeDiagram from './components/TenantDataScopeDiagram.vue'
import TrackPipelineDiagram from './components/TrackPipelineDiagram.vue'
import XinchuangMatrixDiagram from './components/XinchuangMatrixDiagram.vue'
import { initDocsAnalytics } from './analytics'
import { useTaskChecks } from './task-checks'
import './custom.css'
import './doc.css'
import './home.css'

export default {
  extends: DefaultTheme,
  Layout: defineComponent({
    name: 'MsLayout',
    setup() {
      useTaskChecks()
      return () =>
        h(DefaultTheme.Layout, null, {
          'layout-bottom': () => h(DemoPhone),
        })
    },
  }),
  enhanceApp({ app, router }) {
    app.component('ArchDiagram', ArchDiagram)
    app.component('AuthFlowDiagram', AuthFlowDiagram)
    app.component('BenchmarkCharts', BenchmarkCharts)
    app.component('BenchmarkExplorer', BenchmarkExplorer)
    app.component('DemoPhone', DemoPhone)
    app.component('ErrorLookup', ErrorLookup)
    app.component('HomeBenchBand', HomeBenchBand)
    app.component('HomeLanding', HomeLanding)
    app.component('IconCatalog', IconCatalog)
    app.component('InlinePhoneDemo', InlinePhoneDemo)
    app.component('MsIcon', MsIcon)
    app.component('SecurityDefenseDiagram', SecurityDefenseDiagram)
    app.component('TenantDataScopeDiagram', TenantDataScopeDiagram)
    app.component('TrackPipelineDiagram', TrackPipelineDiagram)
    app.component('XinchuangMatrixDiagram', XinchuangMatrixDiagram)
    // D1: legacy /ms-ui/* (and /en/ms-ui/*) → /uniappx/* (GitHub Pages has no server 301s)
    const legacy = (p: string) =>
      p.replace(
        /^(\/(?:en\/)?)ms-ui(\/|(?:\.html)?(?=[?#]|$))/,
        (_m, pre, rest) => `${pre}uniappx${rest === '.html' ? '/' : rest || '/'}`,
      )
    if (typeof window !== 'undefined') {
      const { pathname, search, hash, hostname } = window.location
      const next = legacy(pathname)
      if (next !== pathname) window.location.replace(next + search + hash)

      const analytics = initDocsAnalytics()
      let syncLang: ((pathOrUrl?: string) => void) | null = null

      // Sync dark/light theme and locale across mugsun.com & *.mugsun.com via shared cookie.
      if (hostname === 'mugsun.com' || hostname.endsWith('.mugsun.com')) {
        const writeSiteCookie = (name: string, value: string) => {
          try {
            document.cookie = `${name}=${value}; Domain=.mugsun.com; Path=/; Max-Age=31536000; SameSite=Lax; Secure`
          } catch {
            // ignore restricted cookie environments
          }
        }
        const localeFromPath = (pathOrUrl: string): 'en' | 'zh-CN' => {
          try {
            const p = new URL(pathOrUrl, window.location.origin).pathname
            return /^\/en(?:\/|$)/.test(p) ? 'en' : 'zh-CN'
          } catch {
            return /^\/en(?:\/|$)/.test(pathOrUrl) ? 'en' : 'zh-CN'
          }
        }
        let lastTheme: string | null = null
        let lastLang: string | null = null
        const syncTheme = () => {
          const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
          if (theme !== lastTheme) {
            lastTheme = theme
            writeSiteCookie('mugsun_theme', theme)
          }
        }
        syncLang = (pathOrUrl = window.location.pathname) => {
          const lang = localeFromPath(pathOrUrl)
          if (lang !== lastLang) {
            lastLang = lang
            writeSiteCookie('mugsun_lang', lang)
          }
        }
        syncTheme()
        syncLang()
        const observer = new MutationObserver(syncTheme)
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class'],
        })
      }

      if (syncLang || analytics.enabled) {
        const prevAfterRouteChange = router.onAfterRouteChange
        router.onAfterRouteChange = async (to) => {
          await prevAfterRouteChange?.(to)
          syncLang?.(to)
          analytics.onRouteChange(to)
        }
      }
    }
    router.onBeforeRouteChange = (to) => {
      // Replace only the legacy prefix. Leave the full query and fragment intact.
      const next = legacy(to)
      if (next !== to) {
        router.go(next)
        return false
      }
    }
  },
} satisfies Theme
