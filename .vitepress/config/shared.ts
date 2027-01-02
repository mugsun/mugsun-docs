import { defineConfig } from 'vitepress'
import { generateLlmsArtifacts } from './llms.ts'
import { taskLists } from './task-lists.ts'

/** Site root default for mugsun.com; use DOCS_BASE=/mugsun-docs/ only for github.io project path. */
const base = process.env.DOCS_BASE ?? '/'
const SITE_ORIGIN = 'https://mugsun.com'

function canonicalUrl(relativePath: string): string | null {
  if (!relativePath || relativePath === '404.md') return null
  const clean = relativePath
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '')
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  return `${SITE_ORIGIN}${cleanBase}${clean}`
}

export const shared = defineConfig({
  // Browser tab / SEO title. Nav bar text is hidden via siteTitle: false
  // because logo.svg already includes the MUGSUN wordmark.
  title: 'mugsun',
  titleTemplate: ':title · mugsun',
  base,
  cleanUrls: true,
  sitemap: {
    hostname: SITE_ORIGIN,
  },
  transformHead({ pageData }) {
    const url = canonicalUrl(pageData.relativePath)
    const llms = pageData.relativePath.startsWith('en/') ? 'en/llms.txt' : 'llms.txt'
    const alternate: ['link', Record<string, string>] = [
      'link', { rel: 'alternate', type: 'text/plain', href: `${base}${llms}`, title: 'LLMs.txt' },
    ]
    if (!url) return [alternate]
    return [
      alternate,
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
    ]
  },
  // Dark is the default look. The switch in the nav bar still offers light.
  appearance: 'dark',
  // Repo-level Keep a Changelog; site page is changelog.md (case collision on Linux)
  srcExclude: ['**/CHANGELOG.md', 'README.md', 'README_EN.md', 'CONTRIBUTING.md', 'AGENTS.md', 'CLAUDE.md', 'docs/**', 'public/**'],
  lastUpdated: true,
  metaChunk: true,
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            // Match the dataset before VitePress groups theme dependencies together.
            groups: [{ name: 'benchmark-data', test: /benchmark-data\.json$/, priority: 100 }],
          },
        },
      },
    },
    plugins: [
      {
        name: 'mugsun:search-index-assets',
        apply: 'build',
        enforce: 'post',
        transform(code, id, options) {
          // Keep VitePress's lazy per-locale loader and its serialized MiniSearch string.
          const locale = /^\/@localSearchIndex([\w-]+)$/.exec(id)?.[1]
          if (options?.ssr || !locale) return
          const match = /^export default (".*");?$/s.exec(code.trim())
          if (!match) return
          const ref = this.emitFile({
            type: 'asset',
            name: `localSearchIndex-${locale}.json`,
            source: JSON.parse(match[1]),
          })
          return {
            code: `const response = await fetch(import.meta.ROLLUP_FILE_URL_${ref})
if (!response.ok) throw new Error('Search index HTTP ' + response.status)
export default await response.text()`,
            map: null,
          }
        },
      },
    ],
  },
  markdown: {
    config: (md) => taskLists(md),
  },
  buildEnd: generateLlmsArtifacts,
  ignoreDeadLinks: [
    // Local run URLs shown as docs examples (not published routes)
    /^https?:\/\/localhost/,
    // README is not a VitePress page; relative LICENSE link is fine in GitHub
    './LICENSE',
  ],
  head: [
    ['link', { rel: 'icon', href: `${base}favicon.ico`, sizes: 'any' }],
    ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
    ['link', { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'mugsun' }],
    // Social cards require an absolute image URL
    ['meta', { property: 'og:image', content: `${SITE_ORIGIN}/brand/banners/github-og-1200x630.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'theme-color', content: '#111111' }],
    // The home page hides what scrolls into view later; it must know before the first paint that scripts run.
    ['script', {}, "document.documentElement.classList.add('js')"],
    // Mirror shared .mugsun.com theme cookie into VitePress storage before check-dark-mode runs (zero flash).
    [
      'script',
      {},
      "(function(){try{var h=location.hostname;if(h==='mugsun.com'||h.endsWith('.mugsun.com')){var m=document.cookie.match(/(?:^|;\\s*)mugsun_theme=(dark|light)(?:;|$)/);if(m)localStorage.setItem('vitepress-theme-appearance',m[1]);}}catch(e){}})();",
    ],
  ],
  themeConfig: {
    // Logo already ships MS mark + MUGSUN wordmark; hide duplicate <span>mugsun</span>
    siteTitle: false,
    logo: {
      light: '/logo.svg',
      dark: '/logo-dark.svg',
      alt: 'mugsun',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/mugsun' },
      {
        icon: {
          svg: '<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Gitee</title><path d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296z"/></svg>',
        },
        link: 'https://gitee.com/mugsun',
        ariaLabel: 'Gitee',
      },
    ],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索',
                buttonAriaLabel: '搜索文档',
              },
              modal: {
                displayDetails: '显示详细列表',
                resetButtonTitle: '清除查询',
                backButtonTitle: '关闭搜索',
                noResultsText: '无法找到相关结果',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭',
                },
              },
            },
          },
        },
      },
    },
  },
})
