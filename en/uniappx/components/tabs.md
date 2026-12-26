---
title: Tabs
demo: pages/demo/nav/tabs
---

# Tabs

Switch between grouped views within a page, supporting `line`, `tag`, and `card` themes, horizontal scrolling, icons, and badges.

## Basic & Scrollable

Bind the active index with `v-model:value`; set `:space-evenly="false"` for horizontally scrollable tab strips.

```vue
<template>
  <ms-tabs v-model:value="active" :items="items" />
  <ms-tabs v-model:value="channel" :items="channels" :space-evenly="false" />
</template>

<script setup lang="ts">
const active = ref(0)
const channel = ref(0)

const items = [
  { label: 'Tab 1' },
  { label: 'Tab 2' },
  { label: 'Tab 3' },
] as Record<string, any>[]

const channels = [
  { label: 'Featured' },
  { label: 'Trending' },
  { label: 'New' },
  { label: 'Apparel' },
  { label: 'Digital' },
  { label: 'Home' },
] as Record<string, any>[]
</script>
```

## Icons, Badges & Content Panel

Items support `icon`, `dot`, `count`, `badge`, and `content`; enable `show-content` to render the panel area below.

```vue
<template>
  <ms-tabs v-model:value="tab" :items="richItems" show-content />
</template>

<script setup lang="ts">
const tab = ref(0)

const richItems = [
  { label: 'Home', icon: 'home-3-line', content: 'Home overview content' },
  { label: 'Inbox', dot: true, content: 'Unread messages list' },
  { label: 'Alerts', count: 8, content: 'System notifications' },
] as Record<string, any>[]
</script>
```

## Themes, Sizes & Disabled

Supports `theme="tag"` / `theme="card"`, `size="lg"`, `:show-line="false"`, and per-item `disabled: true`.

```vue
<template>
  <ms-tabs v-model:value="tagIdx" :items="items" theme="tag" />
  <ms-tabs v-model:value="cardIdx" :items="items" theme="card" />
  <ms-tabs v-model:value="disabledIdx" :items="disabledItems" size="lg" />
</template>

<script setup lang="ts">
const tagIdx = ref(0)
const cardIdx = ref(0)
const disabledIdx = ref(0)

const items = [
  { label: 'Tab 1' },
  { label: 'Tab 2' },
  { label: 'Tab 3' },
] as Record<string, any>[]

const disabledItems = [
  { label: 'Active' },
  { label: 'Available' },
  { label: 'Disabled', disabled: true },
] as Record<string, any>[]
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `number` | `0` | Active tab index; supports `v-model:value` |
| items | `Record<string, any>[]` | `[]` | Tab descriptors supporting `label`, `icon`, `count`, `badge`, `dot`, `disabled`, `content` |
| theme | `'line' \| 'tag' \| 'card'` | `'line'` | Visual style |
| size | `'md' \| 'lg'` | `'md'` | Tab bar height |
| spaceEvenly | `boolean` | `true` | Distribute equally across width; `false` enables horizontal scroll |
| showLine | `boolean` | `true` | Show bottom active indicator under `line` theme |
| showContent | `boolean` | `false` | Render panel area below tab bar |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:value | `(index: number)` | Active index updated for `v-model:value` |
| change | `(index: number)` | Emitted when active tab changes |
| click | `(index: number)` | Emitted when any non-disabled tab is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom panel content when `showContent` is `true` (falls back to active item's `content`) |
