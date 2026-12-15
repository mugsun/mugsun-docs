---
title: Upload
demo: pages/demo/feedback/upload
---

# Upload

Image grid picker and upload status viewer controlled via `v-model:fileList`.

The component handles selection, preview, and status rendering only; perform network uploads inside `@add` and update each item's `status` and `percent`.

## Basic Usage

Bind `v-model:fileList` for adding, removing, and native image preview; set `show-name` to display filenames below tiles.

```vue
<template>
  <ms-upload v-model:fileList="files" :max="9" @add="onAdd" />
  <ms-upload v-model:fileList="namedFiles" :column="3" show-name />
</template>

<script setup lang="ts">
const files = ref<Record<string, any>[]>([
  { url: '/static/demo-cover.png', status: 'done' },
])

const namedFiles = ref<Record<string, any>[]>([
  { url: '/static/demo-cover.png', name: 'contract.png', status: 'done' },
])

function onAdd(picked: Record<string, any>[]): void {
  // Call uni.uploadFile for picked items and update status / percent
  console.log('Added images:', picked.length)
}
</script>
```

## Status & Disabled

Use `status` (`loading` / `failed` / `done`) and `percent` on each item for progress or failure overlays; `disabled` locks all interactions.

```vue
<template>
  <ms-upload :file-list="statusList" :addable="false" />
  <ms-upload :file-list="doneList" disabled />
</template>

<script setup lang="ts">
const statusList = [
  { url: '/static/demo-crop.png', status: 'loading', percent: 68 },
  { url: '/static/demo-cover.png', status: 'loading' },
  { url: '/static/demo-crop.png', status: 'failed' },
] as Record<string, any>[]

const doneList = [
  { url: '/static/demo-cover.png', status: 'done' },
] as Record<string, any>[]
</script>
```

## Size Limit & Imperative Choose

Set `size-limit` (bytes) to filter oversized files and emit `@oversize`; call `ref.choose()` to trigger image selection programmatically.

```vue
<template>
  <ms-upload
    ref="uploadRef"
    v-model:fileList="list"
    :max="3"
    :size-limit="204800"
    :addable="false"
    @oversize="onOversize"
  />
  <ms-button size="sm" @click="uploadRef?.choose()">Choose Image</ms-button>
</template>

<script setup lang="ts">
const list = ref<Record<string, any>[]>([])
const uploadRef = ref<MsUploadComponentPublicInstance | null>(null)

function onOversize(): void {
  uni.showToast({ title: 'Image exceeds 200KB', icon: 'none' })
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| fileList | `Record<string, any>[]` | `[]` | Controlled file list (`v-model:fileList`); item keys: `url`, `name`, `status`, `percent` |
| max | `number` | `9` | Max file count (`0` for unlimited) |
| column | `number` | `4` | Grid columns per row |
| source | `'album' \| 'camera' \| 'both'` | `'both'` | Image picker source |
| showName | `boolean` | `false` | Show filename beneath each tile |
| addable | `boolean` | `true` | Show add tile |
| removable | `boolean` | `true` | Show remove button (blocked while `loading`) |
| disabled | `boolean` | `false` | Disable all interactions |
| preview | `boolean` | `true` | Open native image preview on tap |
| sizeLimit | `number` | `0` | Per-file max size in bytes (`0` for unlimited) |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:fileList | `(list: Record<string, any>[])` | Emitted on add or remove for `v-model:fileList` |
| add | `(picked: Record<string, any>[])` | Emitted with newly selected items |
| remove | `(index: number)` | Emitted when an item is removed |
| click | `(index: number)` | Emitted when a tile is tapped |
| oversize | — | Emitted when a file exceeds `sizeLimit` or `max` is reached |

## Methods

Invoke via component `ref` (see [Calling component methods](/en/uniappx/#methods)).

| Method | Description |
| --- | --- |
| `choose()` | Open image chooser programmatically |
| `getCount(): number` | Return current file count |
