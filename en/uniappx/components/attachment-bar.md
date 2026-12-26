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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `any[]` | - | 附件列表（默认空数组，支持 v-model:items） |
| removable | `boolean` | - | 是否允许移除 |
| showAdd | `boolean` | - | 是否显示尾部添加按钮 |
| maxCount | `number` | - | 最多允许添加的附件数（达到后隐藏添加按钮） |
| disabled | `boolean` | - | 禁用态（屏蔽添加/删除/预览交互） |
| readonly | `boolean` | - | 只读态（仅允许预览，隐藏添加与删除） |
| autoChoose | `boolean` | - | 点击 + 时自动调用 uni.chooseImage 选择图片并自动追加（同时仍会派发 add 事件） |
| openDocument | `boolean` | - | 点击非图片文档时在 App/小程序端自动调用 uni.openDocument 预览 |
| haptic | `boolean` | - | 轻触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| add | Emitted on `add` |
| preview | Emitted on `preview` |
| remove | Emitted on `remove` |
| retry | Emitted on `retry` |
| update:items | Emitted on `update:items` |
