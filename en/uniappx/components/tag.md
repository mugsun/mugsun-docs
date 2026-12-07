---
title: Tag
demo: pages/demo/basic/tag
---

# Tag

`ms-tag` marks a status, category or filter without stretching in column layouts, with optional icon and close button.

With `checkable` on it toggles on tap out of the box (uncontrolled) or binds via `v-model:checked`; solid colored tags automatically invert the close icon to white.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Out-of-the-box and themes -->
  <ms-tag>Default</ms-tag>
  <ms-tag theme="primary">In progress</ms-tag>
  <ms-tag theme="success">Done</ms-tag>
  <ms-tag theme="warning">Pending</ms-tag>
  <ms-tag theme="danger">Overdue</ms-tag>

  <!-- Variants and shapes -->
  <ms-tag variant="solid" theme="primary">Solid</ms-tag>
  <ms-tag variant="outline" theme="primary">Outline</ms-tag>
  <ms-tag variant="light-outline" theme="primary">Light outline</ms-tag>
  <ms-tag shape="round" theme="primary">Pill</ms-tag>

  <!-- Uncontrolled checkable and closable -->
  <ms-tag checkable theme="primary">In stock</ms-tag>
  <ms-tag icon="star-line" variant="solid" theme="primary" closable @close="onClose">Mugsun UI</ms-tag>
</template>

<script setup lang="ts">
function onClose(): void {
  console.log('closed')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning'` | `'default'` | Theme color |
| variant | `'solid' \| 'light' \| 'outline' \| 'light-outline'` | `'light'` | Style: solid / light / outline / light-outline |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |
| shape | `'square' \| 'round' \| 'mark'` | `'square'` | Shape: square / round / mark |
| closable | `boolean` | `false` | Whether to show the close button (auto-inverted on solid colored tags) |
| disabled | `boolean` | `false` | Whether disabled |
| icon | `string` | `''` | Icon name |
| checkable | `boolean` | `false` | Whether it toggles on tap (supports both uncontrolled and controlled) |
| checked | `boolean` | `false` | Whether it is checked. Works with `v-model:checked` |
| maxWidth | `number` | `0` | Maximum text width (px) before truncation; `0` for no limit |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the tag is tapped; not fired while disabled |
| close | — | Fires when the close button is tapped; remove the tag in your state |
| update:checked | `value: boolean` | Fires on tap when `checkable` is on; used by `v-model:checked` |
| change | `value: boolean` | Fires on tap when `checkable` is on; `value` is the new checked state |

## Slots

| Slot | Description |
| --- | --- |
| default | Tag text |
