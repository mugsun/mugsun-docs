---
title: Tag
demo: pages/demo/basic/tag
---

# Tag

Marks a status, category or filter option.

## Themes

```vue
<template>
  <ms-tag>Default</ms-tag>
  <ms-tag theme="primary">Primary</ms-tag>
  <ms-tag theme="success">Success</ms-tag>
  <ms-tag theme="warning">Warning</ms-tag>
  <ms-tag theme="danger">Danger</ms-tag>
</template>
```

## Variants

```vue
<template>
  <ms-tag variant="light" theme="primary">Light</ms-tag>
  <ms-tag variant="solid" theme="primary">Solid</ms-tag>
  <ms-tag variant="outline" theme="primary">Outline</ms-tag>
  <ms-tag variant="light-outline" theme="primary">Light outline</ms-tag>
</template>
```

## Size and shape

```vue
<template>
  <ms-tag size="sm" theme="primary">Small</ms-tag>
  <ms-tag size="md" theme="primary">Medium</ms-tag>
  <ms-tag size="lg" theme="primary">Large</ms-tag>

  <ms-tag shape="square" theme="primary">Square</ms-tag>
  <ms-tag shape="round" theme="primary">Round</ms-tag>
  <ms-tag shape="mark" variant="outline" theme="primary">Mark</ms-tag>
</template>
```

## Icons, truncation and disabled

```vue
<template>
  <ms-tag icon="star" theme="warning">Featured</ms-tag>
  <ms-tag icon="shield" variant="solid" theme="success">Verified</ms-tag>
  <ms-tag theme="primary" :max-width="96">Very long tag label</ms-tag>
  <ms-tag disabled theme="primary">Disabled</ms-tag>
</template>
```

## Checkable and closable

```vue
<template>
  <ms-tag checkable theme="primary">Checkable</ms-tag>
  <ms-tag checkable :checked="true" theme="primary">Checked</ms-tag>
  <ms-tag v-if="show" variant="solid" theme="primary" closable @close="show = false">Closable</ms-tag>
</template>

<script setup lang="ts">
const show = ref(true)
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning'` | `'default'` | Theme color |
| variant | `'solid' \| 'light' \| 'outline' \| 'light-outline'` | `'light'` | Variant: solid / light / outline / light-outline |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |
| shape | `'square' \| 'round' \| 'mark'` | `'square'` | Shape: square / round / mark |
| closable | `boolean` | `false` | Show close button (auto-inverted on solid colored tags) |
| disabled | `boolean` | `false` | Disabled state |
| icon | `string` | `''` | Leading icon name |
| checkable | `boolean` | `false` | Toggleable on tap (supports uncontrolled and controlled) |
| checked | `boolean` | `false` | Checked state; works with `v-model:checked` |
| maxWidth | `number` | `0` | Max width in px before ellipsis; `0` = unlimited |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap; ignored when disabled |
| close | — | Fires when close button is tapped |
| update:checked | `value: boolean` | Fires when `checkable` is toggled |
| change | `value: boolean` | Fires when `checkable` is toggled with new state |

## Slots

| Slot | Description |
| --- | --- |
| default | Tag label |
