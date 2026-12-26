---
title: Image Viewer
demo: pages/demo/display/image-viewer
---

# Image Viewer

`ms-image-viewer` is a full-screen image viewer. Swipe to page through images; a page counter, a close button and a delete button are optional.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| images | `string[]` | `[]` | Image URL list |
| initialIndex | `number` | `0` | Index of the image shown on open, starting from 0 |
| showIndex | `boolean` | `false` | Whether to show the page counter |
| closeBtn | `boolean` | `false` | Whether to show the close button |
| deleteBtn | `boolean` | `false` | Whether to show delete button |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the viewer opens or closes; used by `v-model:visible` |
| close | — | Fires when the viewer closes |
| change | `index: number` | Fires when the page changes; `index` is the current image index |
| delete | `index: number` | Fires when the delete button is tapped; `index` is the current image index. Remove the image from `images` yourself |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the viewer; requires `v-model:visible` |
| `close()` | Closes the viewer; requires `v-model:visible` |
