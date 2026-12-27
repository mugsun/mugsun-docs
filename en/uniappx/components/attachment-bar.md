---
title: Attachment Bar
demo: pages/demo/media/attachment-bar
---

# Attachment Bar

Horizontal strip displaying queued image and document attachments with preview and removal.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-attachment-bar :items="defaultFiles" />
  <!-- 增删、上传中与失败重试 -->
  <ms-attachment-bar
    :items="files"
    :max-count="6"
    @add="onAdd"
    @remove="onRemove"
    @retry="onRetry"
    @preview="onPreview"
  />
  <!-- 图片上传遮罩与禁用态 -->
  <ms-attachment-bar :items="imageStates" :show-add="false" @retry="onImageRetry" @preview="onPreview" />
  <ms-attachment-bar :items="defaultFiles" :disabled="true" />
</template>

<script setup lang="ts">
type FileItem = {
  id: string
  type: 'image' | 'file'
  name: string
  url?: string
  sizeText?: string
  status: 'ready' | 'uploading' | 'error'
  progress?: number
}

const defaultFiles = ref<FileItem[]>([
  { id: 'def-img', type: 'image', name: '设计稿.png', url: '/static/demo-cover-coast.jpg', sizeText: '1.2MB', status: 'ready' },
  { id: 'def-pdf', type: 'file', name: '产品方案.pdf', sizeText: '420KB', status: 'ready' },
])

const files = ref<FileItem[]>([
  { id: 'f2', type: 'file', name: '需求评审纪要.pdf', sizeText: '1.4MB', status: 'uploading', progress: 65 },
  { id: 'f3', type: 'file', name: '数据报表.xlsx', sizeText: '312KB', status: 'error' },
  { id: 'f1', type: 'image', name: '界面截图.png', url: '/static/demo-cover-coast.jpg', sizeText: '860KB', status: 'ready' },
])

const imageStates = ref<FileItem[]>([
  { id: 'im1', type: 'image', name: '海岸.jpg', url: '/static/demo-cover-coast.jpg', status: 'uploading', progress: 48 },
  { id: 'im2', type: 'image', name: '建筑.jpg', url: '/static/demo-cover-arch.jpg', status: 'error' },
  { id: 'im3', type: 'image', name: '城市.jpg', url: '/static/demo-cover-city.jpg', status: 'ready' },
])

function onAdd() : void {
  console.log('onAdd')
}

function onRemove(item: FileItem, idx: number) : void {
  console.log('onRemove')
}

function onRetry(item: FileItem) : void {
  console.log('onRetry')
}

function onPreview(item: FileItem) : void {
  console.log('onPreview')
}

function onImageRetry(item: FileItem) : void {
  console.log('onImageRetry')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Automatically hides itself when `items` is empty and the add button is not shown, so no outer `v-if` guard is needed.
- Image thumbnails that fail to load gracefully fall back to file cards instead of showing broken images.
- Taps on items with `status="uploading"` are ignored until the upload completes or fails.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `AttachmentItem[]` | `[]` | Attachment list (supports `v-model:items`); each item has `id` and `name`, plus optional `type` (`'image' \| 'file'`), `url`, `sizeText`, `status` (`'ready' \| 'uploading' \| 'error'`), and `progress` |
| removable | `boolean` | `true` | Shows the corner remove button on each item |
| showAdd | `boolean` | `true` | Shows the trailing `+` button to add more attachments |
| maxCount | `number` | `9` | Maximum attachment count; hides the add button once reached |
| disabled | `boolean` | `false` | Disables adding, removing, previewing, and retrying |
| readonly | `boolean` | `false` | Allows preview only while hiding add/remove controls and blocking retries |
| autoChoose | `boolean` | `false` | Calls `uni.chooseImage` and appends chosen images on `+` tap (still emits `add`) |
| openDocument | `boolean` | `false` | Calls `uni.openDocument` automatically for non-image files on App and Mini Program |
| haptic | `boolean` | `true` | Triggers light haptic feedback on add, remove, or retry |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:items | `(items: AttachmentItem[])` | Fires after removing an item or appending images via `autoChoose` for `v-model:items` |
| add | — | Fires when the trailing add button is tapped |
| remove | `(item: AttachmentItem, index: number)` | Fires when an item's close button is tapped, passing the removed item and its previous index |
| preview | `(item: AttachmentItem, index: number)` | Fires when a ready card is tapped (images also invoke `uni.previewImage`) |
| retry | `(item: AttachmentItem, index: number)` | Fires when a card with `status="error"` is tapped (suppressed in `readonly` or `disabled` state) |
