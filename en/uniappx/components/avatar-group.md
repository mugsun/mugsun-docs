---
title: Avatar Group
demo: pages/demo/display/avatar-group
---

# Avatar Group

Displays a horizontal row of overlapping avatars and collapses extra items into a `+N` counter slot.

## Basic Usage

Pass an array of items via `list`; each item accepts `src`, `text`, or `icon`.

```vue
<template>
  <ms-avatar-group :list="list" @click="onTap" />
</template>

<script setup lang="ts">
const list: Record<string, any>[] = [
  { src: '/static/brand/avatar-240.png' },
  { text: 'L' },
  { text: 'C' },
  { icon: 'person' },
]

function onTap(payload: Record<string, any>): void {
  uni.showToast({ title: 'Tapped #' + (payload['index'] as number).toString(), icon: 'none' })
}
</script>
```

## Overflow Collapse

Set `max-count` to cap total slots (including the `+N` counter slot).

```vue
<template>
  <ms-avatar-group :list="members" :max-count="4" @click="onTap" />
</template>

<script setup lang="ts">
const members: Record<string, any>[] = [
  { src: '/static/brand/avatar-240.png' },
  { text: 'A' },
  { text: 'B' },
  { text: 'C' },
  { text: 'D' },
  { text: 'E' },
]

function onTap(payload: Record<string, any>): void {
  if (payload['overflow'] as boolean) {
    uni.showToast({ title: 'View all members', icon: 'none' })
  }
}
</script>
```

## Sizes and Shapes

Control group appearance via `size` (`sm` / `md` / `lg`) and `shape` (`circle` / `round`).

```vue
<template>
  <ms-avatar-group :list="members" :max-count="4" size="sm" />
  <ms-avatar-group :list="members" :max-count="4" size="lg" shape="round" />
</template>

<script setup lang="ts">
const members: Record<string, any>[] = [
  { src: '/static/brand/avatar-240.png' },
  { text: 'A' },
  { text: 'B' },
  { text: 'C' },
  { text: 'D' },
]
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | Avatar items (`src`, `text`, `icon`) |
| maxCount | `number` | `-1` | Max total slots including counter (`< 0` unlimited) |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Avatar size preset |
| shape | `'circle' \| 'round'` | `'circle'` | Avatar shape |
| mode | `string` | `'aspectFill'` | Image mode forwarded to `ms-avatar` |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| click | `(payload: Record<string, any>)` | Emitted on avatar or counter tap (`{ index, item, overflow }`) |
| error | `(payload: Record<string, any>)` | Forwarded image error (`{ index }`) |
