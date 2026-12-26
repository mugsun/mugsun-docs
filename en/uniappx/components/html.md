---
title: Html
demo: pages/demo/display/html
---

# Html

Native rich HTML renderer that automatically adapts typography and colors to dark mode.

## Basic usage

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

## Usage notes

- Built-in pure-TypeScript sanitization strips `<script>`, `<iframe>`, inline event attributes, and `javascript:` URLs across all platforms.
- On App, articles reaching `4000` characters automatically switch to native `<rich-text mode="native">` for smooth long-form rendering.
- Tables and code blocks wrap inside horizontal `<scroll-view>` containers so wide content never overflows narrow viewports.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | `''` | HTML string to render (automatically sanitized against `<script>`, `<style>`, `<iframe>`, and unsafe URLs) |
| space | `'' \| 'ensp' \| 'emsp' \| 'nbsp'` | `''` | Consecutive whitespace display mode |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Body font-size scale (`13px` / `14px` / `16px`; falls back to global config) |
| selectable | `boolean` | `true` | Allows selecting and copying body and code text |
| previewImage | `boolean` | `true` | Automatically invokes `uni.previewImage` across all article images when an image is tapped |
| emptyText | `string` | `''` | Fallback text shown when `content` is empty and no `#empty` slot is provided |
| copyCode | `boolean` | `true` | Displays a one-tap copy button in the top-right corner of code blocks |
| haptic | `boolean` | `true` | Triggers light haptic feedback when tapping links, images, or copying code |
| nativeRichText | `boolean` | `false` | Forces native `<rich-text mode="native">` on App (enabled automatically at `4000+` characters) |
| nativeDark | `boolean \| null` | `null` | Overrides dark-mode styling on the App native path (`null` follows the active theme) |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| link-click | `(href: string)` | Emitted when a safe hyperlink is tapped |
| image-click | `(payload: { src: string; urls: string[] })` | Emitted when an embedded image is tapped with its URL and the full list of article images |
| item-click | `(payload: { type: 'link' \| 'image'; href: string; src: string })` | Unified event emitted on either link or image taps |
| code-copy | `(code: string)` | Emitted with the raw code snippet after copying a code block to the clipboard |

## Slots

| Slot | Description |
| --- | --- |
| empty | Custom empty placeholder shown when `content` is blank or produces no safe content; overrides `emptyText` |

## Methods

| Method | Description |
| --- | --- |
| `getImageUrls(): string[]` | Returns a shallow copy of all sanitized image URLs extracted from `content` |
