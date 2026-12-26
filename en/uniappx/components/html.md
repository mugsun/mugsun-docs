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
const baseHtml =

const fontSize = ref<'sm' | 'md' | 'lg'>('md')

const mediaHtml =

const richHtml =

const selectable = ref<boolean>(true)

const spaceMode = ref<MsHtmlSpace>('')

const tableHtml =

function onLinkClick(href: string) : void {
  console.log('onLinkClick')
}

function onImageClick(payload: Record<string, any>) : void {
  console.log('onImageClick')
}

function onItemClick(_payload: Record<string, any>): void {}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | - | 待渲染的 HTML 字符串 |
| space | `'' \| 'ensp' \| 'emsp' \| 'nbsp'` | - | 连续空格显示模式：'' / 'ensp' / 'emsp' / 'nbsp' |
| size | `'sm' \| 'md' \| 'lg'` | - | 字号档位：sm \| md \| lg |
| selectable | `boolean` | - | 文本是否可选中复制 |
| previewImage | `boolean` | - | 点击富文本内图片时是否自动调起 uni.previewImage |
| emptyText | `string` | - | content 为空且未提供 #empty 插槽时的可选占位文案 |
| copyCode | `boolean` | - | 是否在代码块右上角提供一键复制按钮 |
| haptic | `boolean` | - | 点击链接或图片时是否触发轻触觉反馈 |
| nativeRichText | `boolean` | - | App 蒸汽模式是否强制走 C 语言原生 &lt;rich-text mode="native"&gt;（超过 4000 字长文默认自动启用） |
| nativeDark | `boolean \| null` | - | App 原生通道是否使用暗色文字（为空时自动读取系统 osTheme） |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| code-copy | Emitted on `code-copy` |
| image-click | Emitted on `image-click` |
| item-click | Emitted on `item-click` |
| link-click | Emitted on `link-click` |

## Slots

| Slot | Description |
| --- | --- |
| empty | Named slot `#empty` |

## Methods

| Method | Description |
| --- | --- |
| getImageUrls() | Exposed instance method `getImageUrls` |
