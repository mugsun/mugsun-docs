---
title: Divider 分割线
demo: pages/demo/basic/divider
---

# Divider 分割线

`ms-divider` 是分割线，默认启用 `0.5px` 光学发丝线，可水平或垂直放置并切换实线、虚线或点线。

分割线中间可以带文字，文字位置可设为靠左、居中或靠右，也可以用默认插槽放自定义内容。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与文案对齐 -->
  <ms-divider />
  <ms-divider text="左对齐" align="left" />
  <ms-divider text="我是有底线的" align="center" />
  <!-- 线型、极细线与实时切换 -->
  <ms-divider hairline text="极细实线" />
  <ms-divider dashed text="虚线分割" />
  <ms-divider line-style="dotted" text="点线分割" />
  <!-- 垂直分割线 -->
  <ms-divider layout="vertical" />
  <ms-divider layout="vertical" dashed />
  <ms-divider layout="vertical" line-style="dotted" />
</template>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| layout | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向：水平或垂直 |
| direction | `'horizontal' \| 'vertical' \| ''` | `''` | 方向别名（与 `layout` 等价） |
| align | `'left' \| 'center' \| 'right'` | `'center'` | 文字位置 |
| dashed | `boolean` | `false` | 是否虚线（向后兼容，优先于 `lineStyle`） |
| lineStyle | `'solid' \| 'dashed' \| 'dotted'` | `'solid'` | 线条样式：实线、虚线或点线 |
| hairline | `boolean` | `true` | 是否启用 `0.5px` 光学发丝线（`scaleY(0.5)` / `scaleX(0.5)`） |
| spacing | `'none' \| 'sm' \| 'md' \| 'lg'` | `'none'` | 内置对称外边距（水平为上下，垂直为左右） |
| text | `string` | `''` | 分割线上的文字 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义分割线上的内容，默认显示 `text` |
