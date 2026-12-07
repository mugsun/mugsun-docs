---
title: Cell Group
demo: pages/demo/basic/cell
---

# Cell Group

`ms-cell-group` groups [`ms-cell`](./cell) or [`ms-form-item`](./form-item) rows with optional header and footer text, in full-width or card styles.

The divider on the last row is removed automatically. When wrapping `ms-form-item` inside a form, side padding is added and inner input borders are hidden; both row types can be mixed.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="Single-line title" icon="customer-service-line" arrow />
    <ms-cell title="Single-line title" icon="global-line" arrow />
    <ms-cell title="Single-line title" icon="lock-line" arrow :bordered="false" />
  </ms-cell-group>
  <ms-cell-group>
    <ms-cell title="Common features" icon="apps-line" description="High-quality component library" arrow />
    <ms-cell title="Pricing" icon="price-tag-3-line" note="+￥32" arrow />
    <ms-cell title="Message notifications" icon="customer-service-line" note="Test" arrow />
    <ms-cell title="Tag page" icon="gift-line" note="Test" arrow :bordered="false" />
  </ms-cell-group>
</template>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'card'` | `'default'` | Style: `default` is full-width, `card` is a card |
| title | `string` | `''` | Group title shown above the group |
| footer | `string` | `''` | Footer description shown below the group; wraps across lines |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-cell` or `ms-form-item` items here |
