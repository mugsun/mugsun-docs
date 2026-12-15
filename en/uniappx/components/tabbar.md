---
title: Tabbar
demo: pages/demo/nav/tabbar
---

# Tabbar

Bottom primary navigation bar with labels, icons, badges, muted active style, and floating capsule shape.

Fixed to the bottom by default; enable `placeholder` to reserve matching space in normal document flow.

## Basic Usage

Define items via `items` and bind the active tab index with `v-model:value`.

```vue
<template>
  <ms-tabbar v-model:value="active" :items="items" placeholder />
</template>

<script setup lang="ts">
const active = ref(0)

const items = [
  { label: 'Home', icon: 'home-3-line' },
  { label: 'Explore', icon: 'search-line' },
  { label: 'Inbox', icon: 'megaphone-line' },
  { label: 'Profile', icon: 'user-3-fill' },
] as Record<string, any>[]
</script>
```

## Badges & Disabled Items

Each item accepts `count` (number), `dot` (red dot), `badge` (text label), and `disabled`.

```vue
<template>
  <ms-tabbar v-model:value="active" :items="items" :fixed="false" />
</template>

<script setup lang="ts">
const active = ref(0)

const items = [
  { label: 'Home', icon: 'home-3-line', count: 16 },
  { label: 'Explore', icon: 'search-line', dot: true },
  { label: 'Inbox', icon: 'megaphone-line', badge: 'New' },
  { label: 'Disabled', icon: 'user-3-fill', disabled: true },
] as Record<string, any>[]
</script>
```

## Themes, Dividers & Floating Capsule

Use `theme="tag"` for bold neutral selection, `split` for item dividers, and `shape="round"` for a floating pill bar.

```vue
<template>
  <ms-tabbar v-model:value="a" :items="items" theme="tag" :fixed="false" />
  <ms-tabbar v-model:value="b" :items="items" split :fixed="false" />
  <ms-tabbar v-model:value="c" :items="iconOnly" shape="round" :fixed="false" />
</template>

<script setup lang="ts">
const a = ref(1)
const b = ref(0)
const c = ref(0)

const items = [
  { label: 'Home', icon: 'home-3-line' },
  { label: 'Explore', icon: 'search-line' },
  { label: 'Profile', icon: 'user-3-fill' },
] as Record<string, any>[]

const iconOnly = [
  { icon: 'home-3-line' },
  { icon: 'search-line' },
  { icon: 'megaphone-line' },
  { icon: 'user-3-fill' },
] as Record<string, any>[]
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `number` | `0` | Active index; supports `v-model:value` |
| items | `Record<string, any>[]` | `[]` | Item list supporting `label`, `icon`, `count`, `badge`, `dot`, `disabled` |
| theme | `'normal' \| 'tag'` | `'normal'` | Active highlight: `normal` primary color / `tag` bold text |
| shape | `'normal' \| 'round'` | `'normal'` | Layout shape: full-width or floating capsule |
| bordered | `boolean` | `true` | Show top border |
| split | `boolean` | `false` | Show vertical dividers between items |
| fixed | `boolean` | `true` | Fix bar to bottom of viewport |
| placeholder | `boolean` | `false` | Reserve flow space when `fixed` is `true` |
| safeAreaInsetBottom | `boolean` | `true` | Add bottom safe-area padding |
| zIndex | `number` | `400` | CSS `z-index` when fixed |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:value | `(index: number)` | Emitted on selection change for `v-model:value` |
| change | `(index: number)` | Emitted when selected tab changes |
