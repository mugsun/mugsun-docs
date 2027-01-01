import { defineConfig } from 'vitepress'
import { shared } from './shared.ts'
import { zh } from './zh.ts'
import { en } from './en.ts'

export default defineConfig({
  ...shared,
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/',
      ...zh,
      markdown: {
        container: {
          tipLabel: '提示',
          warningLabel: '注意',
          dangerLabel: '警告',
          infoLabel: '说明',
          detailsLabel: '详情',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      ...en,
    },
  },
})
