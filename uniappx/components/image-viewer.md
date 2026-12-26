---
title: Image Viewer 预览
demo: pages/demo/display/image-viewer
---

# Image Viewer 预览

`ms-image-viewer` 是全屏图片预览，左右滑动翻页，可以显示页码、关闭按钮和删除按钮。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <ms-image-viewer
    v-model:visible="defaultVisible"
    :images="DEMO_IMAGES"
    @close="onClose"
    @change="onChange"
  />
  <ms-image-viewer
    ref="viewerRef"
    v-model:visible="viewerVisible"
    :images="viewerImages"
    :captions="viewerCaptions"
    :initial-index="viewerInitial"
    :show-index="viewerShowIndex"
    :close-btn="viewerCloseBtn"
    :delete-btn="viewerDeleteBtn"
    :save-btn="viewerSaveBtn"
    :circular="viewerCircular"
    :close-on-click="viewerCloseOnClick"
    @close="onClose"
    @change="onChange"
    @delete="onDelete"
    @save="onSave"
  />
</template>

<script setup lang="ts">
const DEMO_CAPTIONS = ['晨曦海岸', '蓝调城市', '午后手冲', '极简建筑'] as string[]

const DEMO_IMAGES = [
  '/static/demo-cover-coast.jpg',
  '/static/demo-cover-city.jpg',
  '/static/demo-cover-coffee.jpg',
  '/static/demo-cover-arch.jpg',
] as string[]

const defaultVisible = ref(false)

const viewerCaptions = ref<string[]>(DEMO_CAPTIONS.slice(0))

const viewerCircular = ref(false)

const viewerCloseBtn = ref(false)

const viewerCloseOnClick = ref(true)

const viewerDeleteBtn = ref(false)

const viewerImages = ref<string[]>(DEMO_IMAGES.slice(0))

const viewerInitial = ref(0)

const viewerSaveBtn = ref(false)

const viewerShowIndex = ref(true)

const viewerVisible = ref(false)

function onClose() : void {
  console.log('onClose')
}

function onChange(index: number) : void {
  console.log('onChange')
}

function onDelete(index: number) : void {
  console.log('onDelete')
}

function onSave(payload: Record<string, any>) : void {
  console.log('onSave')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示 |
| images | `string[]` | `[]` | 图片地址列表 |
| initialIndex | `number` | `0` | 打开时显示第几张，从 0 开始 |
| showIndex | `boolean` | `false` | 是否显示页码 |
| closeBtn | `boolean` | `false` | 是否显示关闭按钮 |
| deleteBtn | `boolean` | `false` | 是否显示删除按钮 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `value: boolean` | 显示状态变化时触发，用于 `v-model:visible` |
| close | — | 预览关闭时触发 |
| change | `index: number` | 翻页时触发，`index` 是当前图片的下标 |
| delete | `index: number` | 点击删除按钮时触发，`index` 是当前图片的下标；图片需要自行从 `images` 中移除 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 打开预览，需配合 `v-model:visible` |
| `close()` | 关闭预览，需配合 `v-model:visible` |
