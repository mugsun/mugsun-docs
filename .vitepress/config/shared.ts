import { defineConfig } from 'vitepress'
import { generateLlmsArtifacts } from './llms'
import { taskLists } from './task-lists'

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
    if (!url) return
    return [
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
    ['link', { rel: 'alternate', type: 'text/plain', href: `${base}llms.txt`, title: 'LLMs.txt' }],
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
