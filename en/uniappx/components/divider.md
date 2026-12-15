---
title: Divider
demo: pages/demo/basic/divider
---

# Divider

`ms-divider` is a divider line, horizontal or vertical, solid or dashed.

It can carry text placed left, center or right, or custom content through the default slot.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与文案对齐 -->
  <ms-divider />
  <ms-divider text="左对齐" align="left" />
  <ms-divider text="居中" align="center" />
  <!-- 虚线与插槽 -->
  <ms-divider dashed />
  <ms-divider dashed text="虚线文案" />
  <ms-divider>
    <ms-tag size="sm" theme="primary">自定义插槽</ms-tag>
  </ms-divider>
  <!-- 垂直分割线 -->
  <ms-divider layout="vertical" />
  <ms-divider layout="vertical" dashed />
</template>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| layout | `'horizontal' \| 'vertical'` | `'horizontal'` | Direction: horizontal or vertical |
| align | `'left' \| 'center' \| 'right'` | `'center'` | Text position |
| dashed | `boolean` | `false` | Whether dashed |
| text | `string` | `''` | Text on the divider |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom content on the divider; shows `text` by default |
