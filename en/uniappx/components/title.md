---
title: Title
demo: pages/demo/nav/title
---

# Title

`ms-title` is a heading with levels `h1` to `h6` and optional truncation by line count.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 标题层级 -->
  <ms-title content="默认标题" />
  <ms-title content="一级标题 H1（可点）" level="h1" clickable @click="onTitleClick" />
  <ms-title content="二级标题 H2" level="h2" />
  <!-- 对齐与省略截断 -->
  <ms-title content="居中标题" level="h4" align="center" />
  <ms-title content="右对齐标题" level="h4" align="right" />
  <ms-title
    level="h4"
    :lines="1"
    content="这是一段很长的标题文案用来演示单行省略截断效果请不要折行"
  />
  <!-- 长按复制与自定义内容 -->
  <ms-title
    level="h4"
    selectable
    content="长按或拖拽可选中复制此标题"
  />
  <ms-title level="h4" tone="primary">2026 年度设计系统报告</ms-title>
</template>

<script setup lang="ts">
function onTitleClick() : void {
  console.log('onTitleClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | `''` | Title text |
| level | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6'` | `'h1'` | Heading level, `h1` to `h6` |
| lines | `number` | `0` | Maximum number of lines before truncation; `0` for no limit |
| align | `'left' \| 'center' \| 'right'` | `'left'` | Alignment |
| tone | `'default' \| 'secondary' \| 'tertiary' \| 'primary'` | `'default'` | Semantic text tone: primary text, secondary, tertiary muted, or brand primary |
| clickable | `boolean` | `false` | Shows press state and pointer cursor (does not block `@click`) |
| haptic | `boolean` | `true` | Light haptic feedback when `clickable` is true |
| selectable | `boolean` | `false` | Allows long-press text selection and copy |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the title is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Title content; `content` by default |
