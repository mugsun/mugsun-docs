---
title: Citation 引用角标
demo: pages/demo/media/citation
---

# Citation 引用角标

展示 AI 回答参考来源角标与来源详情抽屉，可直达原文链接。

## 基础用法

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

## 使用要点

- 点击行内编号角标会展开底部溯源抽屉，并自动滚动高亮对应来源卡片。
- 开启 `open-link` 时，Web 端新标签打开外链，App 与小程序自动降级为复制链接。
- 来源列表为空时组件自动隐藏，无需业务层额外编写空态判断。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| sources | `CitationSource[]` | `[]` | 引用来源列表，每项含 `title`，可选 `id`、`domain`、`url`、`snippet`、`icon`；空数组时自动隐藏 |
| items | `CitationSource[]` | `[]` | `sources` 的兼容别名（当 `sources` 非空时优先读取 `sources`） |
| title | `string` | `''` | 汇总胶囊自定义文案（留空时按语言显示「已引用 N 篇来源」） |
| sheetTitle | `string` | `'引用来源'` | 底部溯源弹层标题（默认文案自动本地化并附带数量） |
| maxChips | `number` | `6` | 行内最多直接展示的编号角标数，超出折叠为 `+N` 胶囊（`<= 0` 时全量展示） |
| openLink | `boolean` | `false` | 点击含 `http(s)` 链接的来源卡片时是否尝试直开外链（Web 新标签打开，非 Web 降级为复制并轻提示）；`false` 时仅复制链接 |
| zIndex | `number` | `0` | 底部溯源弹层层级（`0` 时沿用 `<ms-popup>` 默认层级） |
| haptic | `boolean` | `true` | 打开弹层、点选来源或复制链接时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| open | `(index: number)` | 打开底部溯源弹层时触发；点编号角标传对应下标 `0..N-1`，点汇总条或 `+N` 胶囊传 `-1` |
| close | — | 底部溯源弹层关闭时触发 |
| select | `(source: CitationSource, index: number)` | 点击弹层内某条来源卡片时触发，返回来源对象与下标 |
| open-link | `(source: CitationSource, index: number)` | `openLink` 为 `true` 且来源含有效 `http://` 或 `https://` 链接时点击卡片触发 |
| copy-fail | `(err: any)` | 调用剪贴板复制来源链接失败时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| summary | `{ count, text }` | 自定义汇总胶囊内部内容（默认渲染链接图标与来源总数文案） |
| item | `{ source, index, active }` | 自定义溯源弹层中单条来源卡片内容 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open(index: number)` | 编程式打开底部溯源弹层并滚动高亮 `index` 对应条目（传 `-1` 仅展开不高亮） |
| `close()` | 编程式关闭底部溯源弹层并派发 `close` 事件 |
