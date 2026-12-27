---
title: Citation
demo: pages/demo/media/citation
---

# Citation

Inline reference badges and source detail sheet for grounded AI answers.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-citation :items="defaultSources" />
  <!-- 结合 AI 回答正文 -->
  <ms-citation :sources="sources" @select="onSelect" />
  <!-- 超出折叠与长链接溯源 -->
  <ms-citation :sources="manySources" :max-chips="3" sheet-title="参考资料" @select="onSelect" />
  <!-- 自定义卡片模板与外链直开 -->
  <ms-citation :sources="defaultSources" open-link sheet-title="官方文档直达" @open-link="onOpenLink">
    <template #item="{ source, index }">
      <view>
        <ms-tag theme="primary" variant="light" size="sm">来源 {{ index + 1 }}</ms-tag>
        <text>{{ source.title }}</text>
      </view>
    </template>
  </ms-citation>
</template>

<script setup lang="ts">
const defaultSources = [
  {
    id: 'd1',
    title: '蒸汽模式渲染管线与视图优化指南',
    domain: 'doc.dcloud.net.cn',
    url: 'https://doc.dcloud.net.cn/uni-app-x/vapor/',
    snippet: '结合回收列表与静态视图合并，可将长列表内存与节点开销降低一个数量级。',
  },
  {
    id: 'd2',
    title: '设计令牌与四端主题切换方案',
    domain: 'doc.dcloud.net.cn',
    url: 'https://doc.dcloud.net.cn/uni-app-x/css/',
    snippet: '组件直接消费带回退的主题变量，宿主一行即可切换亮暗与品牌气质。',
  },
]

const manySources = [
  {
    id: 'm1',
    title: '安全区与底部弹层视觉规范',
    domain: 'design.mugsun.dev',
    url: 'https://design.mugsun.dev/guidelines/bottom-sheet-safe-area-and-elevation-tokens/v10',
    snippet: '底部弹层采用通栏顶栏分割线与抬升表面色，避免双层留白与暗黑融底。',
    icon: 'document-text',
  },
  {
    id: 'm2',
    title: '跨端主题变量回退策略与实测报告',
    domain: 'perf.mugsun.dev',
    url: 'https://perf.mugsun.dev/benchmarks/2026/vapor-css-variables-fallback-report',
    snippet: '组件消费带回退值的主题令牌，切换深色与品牌色零重新挂载。',
    icon: 'flash',
  },
  {
    id: 'm3',
    title: '高对比度与暗黑浮层光学层级校准',
    domain: 'a11y.mugsun.dev',
    url: 'https://a11y.mugsun.dev/contrast/dark-elevated-surfaces',
    snippet: '浮层使用抬升底色配合细微高光描边，使弹窗与底层卡片清晰分层。',
  },
  {
    id: 'm4',
    title: '超长网址与窄屏自适应防溢出说明',
    url: 'https://docs.example.org/very/long/documentation/path/for/narrow-viewport/testing/without-domain-fallback?ref=ms-citation',
    snippet: '未提供站点名时自动展示完整网址并单行省略，点击右侧即可一键复制。',
  },
  {
    id: 'm5',
    title: '纯摘要引用条（无外部链接）',
    domain: 'internal.knowledge.base',
    snippet: '不含外链地址时自动收起复制操作，仅展示来源标题与摘要内容。',
  },
]

const sources = [
  {
    id: 'c1',
    title: '移动端长列表性能优化实践',
    domain: 'doc.dcloud.net.cn',
    url: 'https://doc.dcloud.net.cn/uni-app-x/performance/',
    snippet: '合理使用原生回收容器与静态节点拍平，可大幅减少视图实例与布局测量次数。',
  },
  {
    id: 'c2',
    title: '聊天列表顶部加载与视口锚定技巧',
    domain: 'doc.dcloud.net.cn',
    url: 'https://doc.dcloud.net.cn/uni-app-x/component/list-view.html',
    snippet: '聊天页向上翻阅历史消息时保持当前阅读位置稳定不跳动。',
  },
  {
    id: 'c3',
    title: '长文档原生富文本渲染提速方案',
    domain: 'doc.dcloud.net.cn',
    url: 'https://doc.dcloud.net.cn/uni-app-x/component/rich-text.html',
    snippet: '启用原生富文本渲染引擎后，万字长文首帧打开进入毫秒级体验。',
  },
]

function onSelect(src: { title: string }) : void {
  console.log('onSelect')
}

function onOpenLink(src: { title: string }) : void {
  console.log('onOpenLink')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Tapping a numbered citation chip opens the bottom sheet and automatically scrolls to and highlights the matching source card.
- With `open-link` enabled, Web opens valid `http(s)` links in a new tab while App and Mini Program fall back gracefully to copying the URL with a toast.
- Automatically hides itself when no sources are provided, so no wrapper `v-if` check is needed.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| sources | `CitationSource[]` | `[]` | Source list; each item takes `title` plus optional `id`, `domain`, `url`, `snippet`, and `icon` (hidden when empty) |
| items | `CitationSource[]` | `[]` | Alias for `sources` (`sources` takes precedence when non-empty) |
| title | `string` | `''` | Custom summary pill text (defaults to a localized cited-source count) |
| sheetTitle | `string` | `'引用来源'` | Bottom sheet header title (auto-localized by locale with count appended) |
| maxChips | `number` | `6` | Maximum inline numbered chips before collapsing overflow into a `+N` pill (`<= 0` shows all) |
| openLink | `boolean` | `false` | Attempts to open `http(s)` links directly on card tap (new tab on Web; copies link with toast elsewhere); when `false`, only copies the link |
| zIndex | `number` | `0` | Custom `z-index` for the bottom sheet (`0` uses the `<ms-popup>` default) |
| haptic | `boolean` | `true` | Triggers light haptic feedback when opening the sheet, selecting a source, or copying a link |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| open | `(index: number)` | Fires when the source sheet opens; passes `0..N-1` for numbered chips or `-1` for the summary/`+N` pill |
| close | — | Fires when the source sheet closes |
| select | `(source: CitationSource, index: number)` | Fires when a source card inside the sheet is tapped |
| open-link | `(source: CitationSource, index: number)` | Fires on card tap when `openLink` is `true` and `source.url` is a valid `http://` or `https://` URL |
| copy-fail | `(err: any)` | Fires when copying a source URL to the clipboard fails |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| summary | `{ count, text }` | Custom content inside the summary pill (defaults to link icon and source count label) |
| item | `{ source, index, active }` | Custom card template for each source item inside the bottom sheet |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open(index: number)` | Programmatically opens the source sheet and highlights/scrolls to `index` (pass `-1` to open without highlighting) |
| `close()` | Programmatically closes the source sheet and emits `close` |
