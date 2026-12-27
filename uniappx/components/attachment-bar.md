---
title: Attachment Bar 附件栏
demo: pages/demo/media/attachment-bar
---

# Attachment Bar 附件栏

横向滚动展示待发送图片与文件卡片，支持预览与一键移除。

## 基础用法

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

## 使用要点

- 列表为空且不显示添加按钮时组件自动隐藏，无需外层手动加 `v-if`。
- 图片缩略图加载失败会自动降级为文件卡片，避免破图占位。
- `status="uploading"` 期间点击卡片会被拦截，防止未传完误触预览。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `AttachmentItem[]` | `[]` | 附件列表（支持 `v-model:items`），每项含 `id`、`name`，可选 `type`（`'image' \| 'file'`）、`url`、`sizeText`、`status`（`'ready' \| 'uploading' \| 'error'`）、`progress` |
| removable | `boolean` | `true` | 是否显示右上角移除按钮 |
| showAdd | `boolean` | `true` | 是否显示末尾添加按钮 |
| maxCount | `number` | `9` | 最多允许添加的附件数，达到上限后自动隐藏添加按钮 |
| disabled | `boolean` | `false` | 禁用态，屏蔽添加、删除、预览与重试交互 |
| readonly | `boolean` | `false` | 只读态，仅允许预览，隐藏添加与删除且屏蔽重试 |
| autoChoose | `boolean` | `false` | 点击 `+` 时自动调用 `uni.chooseImage` 选图并追加（同时仍派发 `add`） |
| openDocument | `boolean` | `false` | 点击非图片文档时在 App 与小程序端自动调用 `uni.openDocument` 预览 |
| haptic | `boolean` | `true` | 添加、删除或重试时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:items | `(items: AttachmentItem[])` | 删除附件或 `autoChoose` 选图追加后触发，配合 `v-model:items` 使用 |
| add | — | 点击末尾添加按钮时触发 |
| remove | `(item: AttachmentItem, index: number)` | 点击卡片右上角删除按钮时触发，返回被移除的附件对象与原下标 |
| preview | `(item: AttachmentItem, index: number)` | 点击就绪态附件卡片时触发（图片会自动调用 `uni.previewImage`） |
| retry | `(item: AttachmentItem, index: number)` | 点击 `status` 为 `'error'` 的卡片时触发（只读或禁用态不触发） |
