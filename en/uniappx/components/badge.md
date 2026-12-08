---
title: Badge
demo: pages/demo/basic/badge
---

# Badge

Displays a notification count, dot or text indicator.

## Basic usage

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

## Max count and zero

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

## Theme, size and shape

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

## Standalone

When no default slot is passed, `ms-badge` renders standalone automatically without setting `standalone`.

```vue
<template>
  <ms-badge :count="8" />
  <ms-badge :count="120" :max="99" />
  <ms-badge label="HOT" />
  <ms-badge dot />
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| count | `number` | `0` | Numeric count; hidden when `label` or `dot` is set |
| label | `string` | `''` | Text badge; takes priority over `dot` and `count` |
| dot | `boolean` | `false` | Dot badge; takes priority over `count` |
| max | `number` | `99` | Maximum count; renders `max+` when exceeded |
| showZero | `boolean` | `false` | Keep showing when `count` is 0 |
| theme | `'danger' \| 'primary' \| 'success' \| 'warning'` | `'danger'` | Theme color |
| shape | `'circle' \| 'square'` | `'circle'` | Shape |
| size | `'sm' \| 'md'` | `'md'` | Size |
| offset | `number[]` | `[]` | `[x, y]` offset in px |
| standalone | `boolean` | `false` | Standalone display (automatic when default slot is omitted) |

## Slots

| Slot | Description |
| --- | --- |
| default | Anchor content; renders standalone automatically when omitted |
