---
title: Divider
demo: pages/demo/basic/divider
---

# Divider

`ms-divider` is a horizontal or vertical divider with `0.5px` optical hairlines enabled by default, supporting solid, dashed, and dotted styles.

It can carry text placed left, center or right, or custom content through the default slot.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| layout | `'horizontal' \| 'vertical'` | `'horizontal'` | Direction: horizontal or vertical |
| direction | `'horizontal' \| 'vertical' \| ''` | `''` | Direction alias equivalent to `layout` |
| align | `'left' \| 'center' \| 'right'` | `'center'` | Text position |
| dashed | `boolean` | `false` | Whether dashed (legacy shorthand taking precedence over `lineStyle`) |
| lineStyle | `'solid' \| 'dashed' \| 'dotted'` | `'solid'` | Line style: solid, dashed, or dotted |
| hairline | `boolean` | `true` | Enables `0.5px` optical hairline (`scaleY(0.5)` / `scaleX(0.5)`) |
| spacing | `'none' \| 'sm' \| 'md' \| 'lg'` | `'none'` | Built-in symmetric margin (vertical for horizontal dividers, horizontal for vertical) |
| text | `string` | `''` | Text on the divider |
| customClass | `string` | `''` | Extra root CSS class |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom content on the divider; shows `text` by default |
