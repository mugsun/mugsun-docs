---
title: Badge
demo: pages/demo/basic/badge
---

# Badge

`ms-badge` wraps an avatar, icon or button to display a dot, number or text badge in the top-right corner.

Priority is `label` > `dot` > `count`. When no default slot is provided, it renders inline as a standalone badge automatically without requiring `standalone`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Wrapping real components -->
  <ms-badge :count="5">
    <ms-avatar text="M" />
  </ms-badge>
  <ms-badge dot>
    <ms-icon name="notification-line" size="xl" />
  </ms-badge>
  <ms-badge label="NEW">
    <ms-button size="sm" variant="outline">Messages</ms-button>
  </ms-badge>

  <!-- Automatic standalone when no default slot is given -->
  <ms-badge :count="8" />
  <ms-badge :count="120" :max="99" />
  <ms-badge label="HOT" theme="primary" />
  <ms-badge dot />
</template>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| count | `number` | `0` | Numeric badge; hidden when label or dot is set |
| label | `string` | `''` | Text badge; takes priority over dot and count when non-empty |
| dot | `boolean` | `false` | Dot badge; takes priority over count, ignored when label is non-empty |
| max | `number` | `99` | Numeric cap; shows max+ when exceeded |
| showZero | `boolean` | `false` | Whether to still show when count is 0 |
| theme | `'danger' \| 'primary' \| 'success' \| 'warning'` | `'danger'` | Theme color |
| shape | `'circle' \| 'square'` | `'circle'` | Shape |
| size | `'sm' \| 'md'` | `'md'` | Size |
| offset | `number[]` | `[]` | [x,y] offset from the anchor (px) |
| standalone | `boolean` | `false` | Explicit standalone mode (also automatic when default slot is omitted) |

## Slots

| Slot | Description |
| --- | --- |
| default | Anchor content; renders standalone automatically when omitted |
