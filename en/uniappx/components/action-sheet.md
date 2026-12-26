---
title: Action Sheet
demo: pages/demo/feedback/action-sheet
---

# Action Sheet

A bottom menu of actions that emits the selected index and closes automatically.

## Basic Usage

Pass options via `items` and handle selection with `@select`.

```vue
<template>
  <ms-button @click="visible = true">Open sheet</ms-button>
  <ms-action-sheet
    v-model:visible="visible"
    :items="items"
    @select="onSelect"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const items: Record<string, any>[] = [
  { label: 'Take photo' },
  { label: 'Choose from album' },
  { label: 'Save image' },
]

function onSelect(index: number): void {
  uni.showToast({ title: items[index]['label'] as string, icon: 'none' })
}
</script>
```

## Icons and Grid Layout

Add `icon` to items and set `theme="grid"` for a share-sheet grid.

```vue
<template>
  <ms-action-sheet
    v-model:visible="visible"
    theme="grid"
    description="Share to"
    :items="items"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const items: Record<string, any>[] = [
  { label: 'Share', icon: 'share' },
  { label: 'Copy', icon: 'copy' },
  { label: 'Star', icon: 'star' },
  { label: 'Download', icon: 'download' },
]
</script>
```

## Item States and Descriptions

Items support `tone` (`primary` / `danger`), `disabled`, and `description`.

```vue
<template>
  <ms-action-sheet
    v-model:visible="visible"
    align="left"
    description="Choose an action"
    :items="items"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const items: Record<string, any>[] = [
  { label: 'Pin item', tone: 'primary' },
  { label: 'Delete', tone: 'danger', description: 'Cannot be undone' },
  { label: 'Unavailable', disabled: true },
]
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Controls visibility (`v-model:visible`) |
| items | `Record<string, any>[]` | `[]` | Menu items (`label`, `description`, `icon`, `tone`, `disabled`) |
| theme | `'list' \| 'grid'` | `'list'` | List or grid layout |
| align | `'center' \| 'left'` | `'center'` | Text alignment in list mode |
| description | `string` | `''` | Header description text |
| showCancel | `boolean` | `true` | Show bottom cancel button |
| cancelText | `string` | `'Cancel'` | Cancel button label |
| closeOnOverlayClick | `boolean` | `true` | Dismiss when tapping backdrop |
| zIndex | `number` | `1000` | Stacking order |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | Emitted when visibility changes |
| select | `(index: number)` | Emitted with item index on selection |
| cancel | — | Emitted when cancel button is tapped |
| close | — | Emitted when closed |
