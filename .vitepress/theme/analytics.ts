export type AnalyticsLang = 'zh' | 'en'
export type HeroCtaTarget = 'create' | 'quickstart' | 'ms-ui' | 'github' | 'other'
export type HeroCtaPosition = 'hero' | 'cta'

interface LaSdk {
  init?: (config: { id: string; ck: string; autoTrack?: boolean; hashMode?: boolean }) => void
  track?: (event: string, props?: Record<string, string>) => void
}

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

declare global {
  interface ImportMetaEnv {
    readonly VITE_LA51_ID?: string
    readonly VITE_LA51_CK?: string
    readonly VITE_CLARITY_ID?: string
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv
  }

  interface Window {
    LA?: LaSdk
    clarity?: ClarityFn
  }
}

export interface AnalyticsConfig {
  laId: string
  laCk: string
  clarityId: string
}

export interface DocsAnalyticsHandle {
  enabled: boolean
  onRouteChange: (pathOrUrl: string) => void
}

const ID_PATTERN = /^[A-Za-z0-9_-]{4,64}$/
const LA_SCRIPT_ID = 'LA_COLLECT'
const LA_SDK_URL = 'https://sdk.51.la/js-sdk-pro.min.js'
const CLARITY_SCRIPT_ATTR = 'data-ms-clarity'
const SEARCH_DEBOUNCE_MS = 800
const MAX_PENDING_LA_EVENTS = 20

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
const SECRET_PREFIX_PATTERN =
  /(?:^|\s)(?:bearer\s+\S+|eyJ[A-Za-z0-9_.-]{8,}|(?:sk|pk|ghp|gho|ghu|ghs|glpat|ak|ltai)[_-]?[A-Za-z0-9_-]{8,})(?:\s|$)/i
const OPAQUE_TOKEN_PATTERN =
  /(?:^|\s)(?=[A-Za-z0-9_+/=-]{24,}(?:\s|$))(?=\S*[0-9])(?=\S*[A-Za-z])\S+/
const LONG_DIGITS_PATTERN = /\b\d{11,}\b/

export function normalizeAnalyticsId(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  return ID_PATTERN.test(trimmed) ? trimmed : ''
}

export function readBuildAnalyticsEnv(): Record<string, unknown> {
  return {
    VITE_LA51_ID: import.meta.env.VITE_LA51_ID,
    VITE_LA51_CK: import.meta.env.VITE_LA51_CK,
    VITE_CLARITY_ID: import.meta.env.VITE_CLARITY_ID,
  }
}

export function resolveAnalyticsConfig(
  env: Record<string, unknown> = readBuildAnalyticsEnv(),
): AnalyticsConfig {
  const laId = normalizeAnalyticsId(env.VITE_LA51_ID)
  const laCk = normalizeAnalyticsId(env.VITE_LA51_CK) || laId
  const clarityId = normalizeAnalyticsId(env.VITE_CLARITY_ID)
  return { laId, laCk, clarityId }
}

export function detectDocsLang(pathOrUrl?: string): AnalyticsLang {
  try {
    const raw = pathOrUrl ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
    const pathname =
      typeof window !== 'undefined' ? new URL(raw, window.location.origin).pathname : raw
    return /^\/en(?:\/|$)/.test(pathname) ? 'en' : 'zh'
  } catch {
    return /^\/en(?:\/|$)/.test(pathOrUrl ?? '') ? 'en' : 'zh'
  }
}

export function classifyHeroCtaTarget(href: string): HeroCtaTarget {
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://mugsun.com'
    const url = new URL(href, base)
    if (url.hostname === 'start.mugsun.com') return 'create'
    if (url.hostname === 'github.com' || url.hostname.endsWith('.github.com')) return 'github'
    if (/^\/(?:en\/)?guide\/getting-started(?:\/|$)/.test(url.pathname)) return 'quickstart'
    if (/^\/(?:en\/)?demo(?:\/|$)/.test(url.pathname)) return 'ms-ui'
    return 'other'
  } catch {
    return 'other'
  }
}

export function sanitizeSearchQuery(raw: string): string | null {
  const normalized = raw.trim().replace(/\s+/g, ' ')
  if (!normalized) return null
  if (
    EMAIL_PATTERN.test(normalized) ||
    SECRET_PREFIX_PATTERN.test(normalized) ||
    OPAQUE_TOKEN_PATTERN.test(normalized) ||
    LONG_DIGITS_PATTERN.test(normalized)
  ) {
    return null
  }
  return normalized.slice(0, 64)
}

export function initDocsAnalytics(
  config: AnalyticsConfig = resolveAnalyticsConfig(),
): DocsAnalyticsHandle {
  const noop: DocsAnalyticsHandle = {
    enabled: false,
    onRouteChange: () => {},
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return noop
  }

  const { laId, laCk, clarityId } = config
  if (!laId && !clarityId) {
    return noop
  }

  let laReady = false
  let laFailed = false
  const pendingLaEvents: Array<{ name: string; props: Record<string, string> }> = []

  const trackLa = (name: string, props: Record<string, string>) => {
    if (!laId || laFailed) return
    if (laReady && typeof window.LA?.track === 'function') {
      try {
        window.LA.track(name, props)
      } catch {
        // ignore analytics runtime failures
      }
      return
    }
    if (pendingLaEvents.length < MAX_PENDING_LA_EVENTS) {
      pendingLaEvents.push({ name, props })
    }
  }

  const callClarity = (...args: unknown[]) => {
    if (!clarityId) return
    try {
      window.clarity?.(...args)
    } catch {
      // ignore analytics runtime failures
    }
  }

  const setClarityTag = (key: string, value: string) => {
    callClarity('set', key, value)
  }

  const trackEvent = (name: string, props: Record<string, string>) => {
    trackLa(name, props)
    callClarity('event', name)
  }

  // 1. 51.LA V6 async loader
  if (laId) {
    try {
      const mountLa = () => {
        try {
          window.LA?.init?.({ id: laId, ck: laCk, autoTrack: true, hashMode: false })
          laReady = true
          while (pendingLaEvents.length > 0) {
            const next = pendingLaEvents.shift()
            if (next) {
              try {
                window.LA?.track?.(next.name, next.props)
              } catch {
                // ignore
              }
            }
          }
        } catch {
          laFailed = true
          pendingLaEvents.length = 0
        }
      }

      if (typeof window.LA?.init === 'function') {
        mountLa()
      } else if (!document.getElementById(LA_SCRIPT_ID)) {
        const script = document.createElement('script')
        script.id = LA_SCRIPT_ID
        script.charset = 'UTF-8'
        script.async = true
        script.src = LA_SDK_URL
        script.onload = mountLa
        script.onerror = () => {
          laFailed = true
          pendingLaEvents.length = 0
        }
        ;(document.head || document.documentElement).appendChild(script)
      }
    } catch {
      laFailed = true
      pendingLaEvents.length = 0
    }
  }

  // 2. Microsoft Clarity async loader
  if (clarityId) {
    try {
      if (typeof window.clarity !== 'function') {
        const stub: ClarityFn = (...args: unknown[]) => {
          ;(stub.q = stub.q || []).push(args)
        }
        window.clarity = stub
      }
      setClarityTag('site', 'mugsun-docs')
      setClarityTag('lang', detectDocsLang())
      if (!document.querySelector(`script[${CLARITY_SCRIPT_ATTR}="1"]`)) {
        const script = document.createElement('script')
        script.async = true
        script.setAttribute(CLARITY_SCRIPT_ATTR, '1')
        script.src = `https://www.clarity.ms/tag/${clarityId}`
        script.onerror = () => {
          // silently ignore ad-blocker / offline failures
        }
        ;(document.head || document.documentElement).appendChild(script)
      }
    } catch {
      // ignore clarity bootstrap failures
    }
  }

  // 3. Delegated high-value event listeners (attached once per document)
  const docEl = document.documentElement
  if (docEl.dataset.msAnalyticsBound !== '1') {
    docEl.dataset.msAnalyticsBound = '1'

    // Hero / bottom CTA clicks & top-nav "Create" clicks
    document.addEventListener(
      'click',
      (event) => {
        try {
          const rawTarget = event.target
          if (!(rawTarget instanceof Element)) return

          const ctaAnchor = rawTarget.closest<HTMLAnchorElement>(
            '#hero .cta a.btn, #cta-band .cta a.btn',
          )
          if (ctaAnchor) {
            const position: HeroCtaPosition = ctaAnchor.closest('#hero') ? 'hero' : 'cta'
            const target = classifyHeroCtaTarget(ctaAnchor.getAttribute('href') ?? ctaAnchor.href)
            const lang = detectDocsLang()
            trackEvent('hero_cta_click', { target, position, lang })
            return
          }

          const navAnchor = rawTarget.closest<HTMLAnchorElement>('.VPNav a.VPNavMenuLink')
          if (navAnchor) {
            const href = navAnchor.getAttribute('href') ?? navAnchor.href
            const url = new URL(href, window.location.origin)
            if (url.hostname === 'start.mugsun.com') {
              trackEvent('nav_create_click', { lang: detectDocsLang() })
            }
          }
        } catch {
          // ignore delegated click listener errors
        }
      },
      { passive: true },
    )

    // Debounced VitePress local search queries
    let searchTimer: number | null = null
    let lastTrackedQuery = ''
    document.addEventListener(
      'input',
      (event) => {
        try {
          const rawTarget = event.target
          if (
            !(rawTarget instanceof HTMLInputElement) ||
            !rawTarget.matches('.VPLocalSearchBox input')
          ) {
            return
          }
          const rawValue = rawTarget.value
          if (searchTimer !== null) {
            window.clearTimeout(searchTimer)
          }
          searchTimer = window.setTimeout(() => {
            searchTimer = null
            const query = sanitizeSearchQuery(rawValue)
            if (!query || query === lastTrackedQuery) return
            lastTrackedQuery = query
            trackEvent('docs_search', { query, lang: detectDocsLang() })
          }, SEARCH_DEBOUNCE_MS)
        } catch {
          // ignore delegated search listener errors
        }
      },
      { passive: true },
    )
  }

  let lastClarityLang: AnalyticsLang | null = clarityId ? detectDocsLang() : null

  return {
    enabled: true,
    onRouteChange(pathOrUrl: string) {
      if (!clarityId) return
      const nextLang = detectDocsLang(pathOrUrl)
      if (nextLang !== lastClarityLang) {
        lastClarityLang = nextLang
        setClarityTag('lang', nextLang)
      }
    },
  }
}
