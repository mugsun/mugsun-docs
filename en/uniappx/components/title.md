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
  <ms-title content="一级标题 H1" level="h1" @click="onTitleClick" />
  <ms-title content="二级标题 H2" level="h2" />
  <ms-title content="三级标题 H3" level="h3" />
  <!-- 对齐与省略截断 -->
  <ms-title content="居中标题" level="h4" align="center" />
  <ms-title content="右对齐标题" level="h4" align="right" />
  <ms-title
    level="h4"
    :lines="1"
    content="这是一段很长的标题文案用来演示单行省略截断效果请不要折行"
  />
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

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the title is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Title content; `content` by default |
