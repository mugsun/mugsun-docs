---
title: Badge 徽标
demo: pages/demo/basic/badge
---

# Badge 徽标

`ms-badge` 是角标组件，包裹头像、图标或按钮时在右上角展示红点、数字或文案。

优先级为 `label` > `dot` > `count`。未传默认插槽时自动按独立徽标渲染，无需额外写 `standalone`。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 包裹真实组件 -->
  <ms-badge :count="5">
    <ms-avatar text="M" />
  </ms-badge>
  <ms-badge dot>
    <ms-icon name="notification-line" size="xl" />
  </ms-badge>
  <ms-badge label="NEW">
    <ms-button size="sm" variant="outline">消息中心</ms-button>
  </ms-badge>

  <!-- 无插槽自动独立展示 -->
  <ms-badge :count="8" />
  <ms-badge :count="120" :max="99" />
  <ms-badge label="HOT" theme="primary" />
  <ms-badge dot />
</template>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| count | `number` | `0` | 数字徽标；设置了 label 或 dot 时不显示数字 |
| label | `string` | `''` | 文案徽标；非空时优先于 dot 和 count |
| dot | `boolean` | `false` | 圆点徽标；优先于 count，label 非空时不生效 |
| max | `number` | `99` | 数字封顶；超出显示 max+ |
| showZero | `boolean` | `false` | count 为 0 时是否仍显示 |
| theme | `'danger' \| 'primary' \| 'success' \| 'warning'` | `'danger'` | 主题色 |
| shape | `'circle' \| 'square'` | `'circle'` | 外形 |
| size | `'sm' \| 'md'` | `'md'` | 尺寸 |
| offset | `number[]` | `[]` | 相对锚点的 [x,y] 偏移（px） |
| standalone | `boolean` | `false` | 显式声明独立展示（无默认插槽时也会自动独立展示） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 徽标依附的内容；不传时自动独立展示 |
