---
title: Html 富文本
demo: pages/demo/display/html
---

# Html 富文本

原生渲染常用 HTML 富文本片段，自动跟随明暗主题配色。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础排版与空格模式 -->
  <ms-html
    :content="baseHtml"
    :size="fontSize"
    :selectable="selectable"
    :space="spaceMode"
  />
  <!-- 列表、引用与代码块 -->
  <ms-html :content="richHtml" />
  <!-- 链接拦截与多图预览 -->
  <ms-html
    ref="mediaHtmlRef"
    :content="mediaHtml"
    :preview-image="true"
    @link-click="onLinkClick"
    @image-click="onImageClick"
    @item-click="onItemClick"
  />
  <!-- 表格与横向滚动 -->
  <ms-html :content="tableHtml" />
</template>

<script setup lang="ts">
const mediaHtmlRef = ref<any>(null)
const fontSize = ref<'sm' | 'md' | 'lg'>('md')
const selectable = ref<boolean>(true)
const spaceMode = ref<'' | 'ensp' | 'emsp' | 'nbsp'>('')

const baseHtml =
  '<h2>核心体验升级</h2>' +
  '<p>支持<strong>粗体</strong>、<em>斜体</em>与<u>下划线</u>，自动跟随明暗主题。</p>'

const richHtml =
  '<ul><li>内置轻量安全解析器，自动剥离恶意脚本</li><li>代码块支持横向滚动与一键复制</li></ul>' +
  '<blockquote>全部配色自动响应页面主题变量。</blockquote>' +
  '<pre><code>const status = "ready"</code></pre>'

const mediaHtml =
  '<p>查看 <a href="https://example.com/guide">接入指南</a>，或点击配图预览大图。</p>' +
  '<img src="/static/demo-cover-coast.jpg" alt="产品概览" />'

const tableHtml =
  '<table><thead><tr><th>平台</th><th>渲染方式</th></tr></thead>' +
  '<tbody><tr><td>Web / 小程序</td><td>轻量子集排版</td></tr>' +
  '<tr><td>App 端</td><td>轻量子集 / 长文原生</td></tr></tbody></table>'

function onLinkClick(href: string): void {
  console.log('onLinkClick', href)
}

function onImageClick(payload: { src: string; urls: string[] }): void {
  console.log('onImageClick', payload)
}

function onItemClick(payload: { type: 'link' | 'image'; href: string; src: string }): void {
  console.log('onItemClick', payload)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 内置纯 TS 安全清洗，自动剥离 `<script>`、`<iframe>` 与 `javascript:` 链接。
- App 端正文达到 `4000` 字时自动切入 `<rich-text mode="native">` 保障流畅度。
- 表格与代码块内置横向 `<scroll-view>` 滚动，宽表不会撑破页面宽度。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `''` | 待渲染的 HTML 字符串（内置安全清洗，自动移除 `<script>`、`<style>`、`<iframe>` 及危险协议） |
| space | `'' \| 'ensp' \| 'emsp' \| 'nbsp'` | `''` | 连续空格显示模式 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 正文字号档位（对应 `13px` / `14px` / `16px`，缺省跟随全局配置） |
| selectable | `boolean` | `true` | 正文与代码文本是否可选中复制 |
| previewImage | `boolean` | `true` | 点击富文本内图片时是否自动调起 `uni.previewImage` 预览全文配图 |
| emptyText | `string` | `''` | `content` 为空且未提供 `#empty` 插槽时的占位提示文案 |
| copyCode | `boolean` | `true` | 是否在代码块右上角显示一键复制按钮 |
| haptic | `boolean` | `true` | 点击链接、图片或复制代码时是否触发轻触觉反馈 |
| nativeRichText | `boolean` | `false` | App 端是否强制使用原生 `<rich-text mode="native">`（超过 `4000` 字符默认自动启用） |
| nativeDark | `boolean \| null` | `null` | App 原生通道是否使用暗色配色；为 `null` 时自动跟随当前主题 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| link-click | `(href: string)` | 点击安全超链接时触发，参数为目标链接地址 |
| image-click | `(payload: { src: string; urls: string[] })` | 点击富文本内图片时触发，返回当前图片地址及全文图片列表 |
| item-click | `(payload: { type: 'link' \| 'image'; href: string; src: string })` | 点击链接或图片时的统一汇总事件 |
| code-copy | `(code: string)` | 点击代码块复制按钮并成功写入剪贴板后触发，参数为代码原文 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| empty | `content` 为空或清洗后无内容时的自定义空态占位，优先于 `emptyText` |

## 方法

| 方法 | 说明 |
| --- | --- |
| `getImageUrls(): string[]` | 返回从当前 HTML 正文中提取的全部安全图片地址数组 |
