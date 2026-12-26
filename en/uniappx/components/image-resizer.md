---
title: Image Resizer
demo: pages/demo/display/image-resizer
---

# Image Resizer

`ms-image-resizer` crops images. The crop frame stays centered while you drag and zoom the image to choose the area, and the image can also be flipped.

Confirming exports the result: the `confirm` event returns the image as a data URL with its width and height.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 裁剪与导出 -->
  <ms-image-resizer
    ref="squareRef"
    :src="src"
    @confirm="onConfirm"
    @cancel="onCancel"
    @error="onError"
    @change="onChangeMain"
  />
  <!-- 头像圆框与锁比模式 -->
  <ms-image-resizer
    :src="src"
    :crop-width="180"
    :crop-height="180"
    :height="240"
    circle-guide
    clip-circle
    @confirm="onConfirm"
    @cancel="onCancel"
    @error="onError"
  />
  <ms-image-resizer
    :src="src"
    :crop-width="240"
    :crop-height="135"
    :height="220"
    :aspect-ratio="16 / 9"
    hide-flip
    hide-rotate
    @confirm="onConfirm"
    @cancel="onCancel"
    @error="onError"
  />
  <ms-image-resizer
    :src="src"
    :crop-width="180"
    :crop-height="140"
    :height="210"
    :resizable="false"
    hide-flip
    @confirm="onConfirm"
    @cancel="onCancel"
    @error="onError"
  />
</template>

<script setup lang="ts">
const src = ref('/static/demo-cover-arch.jpg')

function onConfirm(payload: Record<string, any>) : void {
  console.log('onConfirm')
}

function onCancel() : void {
  console.log('onCancel')
}

function onError(msg: string) : void {
  console.log('onError')
}

function onChangeMain(payload: Record<string, any>) : void {
  console.log('onChangeMain')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Image URL |
| cropWidth | `number` | `240` | Crop frame width (px) |
| cropHeight | `number` | `240` | Crop frame height (px) |
| height | `number` | `320` | Component height (px) |
| quality | `number` | `1` | Output image quality 0–1 |
| hideFlip | `boolean` | `false` | Whether to hide the flip buttons |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| confirm | `payload: Record<string, any>` | Fires when the export succeeds; `payload` has `src` (a data URL), `width` and `height` |
| cancel | — | Fires when the cancel button is tapped |
| error | `message: string` | Fires when loading or exporting the image fails; `message` describes the error |
| change | `payload: Record<string, any>` | Fires after a drag, zoom or flip; `payload` has `scale`, `flipX` and `flipY` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `reset()` | Restores the initial zoom, position and flip state |
| `confirm()` | Exports the cropped image, same as tapping the confirm button |
