---
title: Badge 徽标
demo: pages/demo/basic/badge
---

# Badge 徽标

用于展示消息数量或状态提示。

## 基础用法

```vue
<template>
  <ms-badge dot>
    <ms-avatar text="M" shape="round" />
  </ms-badge>
  <ms-badge :count="5">
    <ms-avatar text="M" shape="round" />
  </ms-badge>
  <ms-badge label="NEW">
    <ms-avatar text="M" shape="round" />
  </ms-badge>
</template>
```

## 最大值与零值

```vue
<template>
  <ms-badge :count="120" :max="99">
    <ms-avatar text="M" shape="round" />
  </ms-badge>
  <ms-badge :count="0" show-zero>
    <ms-avatar text="M" shape="round" />
  </ms-badge>
</template>
```

## 主题、尺寸与形状

```vue
<template>
  <ms-badge theme="primary" :count="8">
    <ms-avatar text="M" shape="round" />
  </ms-badge>
  <ms-badge size="sm" :count="3">
    <ms-avatar text="M" shape="round" />
  </ms-badge>
  <ms-badge shape="square" label="VIP">
    <ms-avatar text="M" shape="round" />
  </ms-badge>
  <ms-badge :count="7" :offset="[6, 6]">
    <ms-avatar text="M" shape="circle" />
  </ms-badge>
</template>
```

## 独立展示

未传默认插槽时自动独立展示，无需额外传 `standalone`。

```vue
<template>
  <ms-badge :count="8" />
  <ms-badge :count="120" :max="99" />
  <ms-badge label="HOT" />
  <ms-badge dot />
</template>
```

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
| standalone | `boolean` | `false` | 独立展示（未传默认插槽时自动开启） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 徽标依附的内容；不传时自动独立展示 |
