---
title: Cropper
demo: pages/demo/display/cropper
---

# Cropper

Cross-platform image cropper with touch pan/zoom gestures and preset aspect ratios.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 头像与比例裁切 -->
  <ms-cropper
    ref="cropperRef"
    v-model:src="cropSrc"
    v-model:ratio="ratio"
    v-model:circle-guide="circleGuide"
    @confirm="onConfirm"
  />
  <!-- 默认空态占位 -->
  <ms-cropper />
</template>

<script setup lang="ts">
const cropperRef = ref<any>(null)
const samples = ['/static/demo-cover-arch.jpg', '/static/demo-cover-coast.jpg', '/static/demo-cover-coffee.jpg']
const cropSrc = ref(samples[0])
const ratio = ref('1:1')
const circleGuide = ref(false)

function onConfirm(payload: { src: string; width: number; height: number }): void {
  console.log('onConfirm', payload)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Switching aspect ratios recalculates the crop frame in place while preserving existing zoom, rotation, and flip transforms.
- Enabling `circleGuide` automatically locks the ratio to `1:1`; selecting another ratio disables the circular guide.
- Uses `uni.chooseMedia` on WeChat Mini Program and `uni.chooseImage` elsewhere; user cancellation does not emit `error`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Source image URL (`v-model:src`); renders an empty picker placeholder when empty |
| modelValue | `string \| null` | `null` | Default `v-model` binding synced with `src` |
| ratio | `string` | `'1:1'` | Active aspect-ratio preset key (`v-model:ratio`; built-in `1:1`, `4:3`, `16:9`, `free`) |
| ratioOptions | `CropperRatioOption[] \| null` | `null` | Custom ratio presets (`{ key, label, value }`, where `value <= 0` means freeform) |
| circleGuide | `boolean` | `false` | Shows a circular avatar overlay (`v-model:circle-guide`; forces `1:1` when enabled) |
| showCircleToggle | `boolean` | `true` | Shows the circular-guide toggle button in the toolbar |
| height | `number` | `280` | Stage height in pixels |
| showRatios | `boolean` | `true` | Shows the preset aspect-ratio bar |
| allowChoose | `boolean` | `true` | Allows picking or replacing an image from album/camera inside the component |
| quality | `number` | `1` | Export image quality from `0` to `1` |
| maxScale | `number` | `3` | Maximum zoom scale multiplier |
| hideRotate | `boolean` | `false` | Hides the 90-degree rotation button |
| hideFlip | `boolean` | `false` | Hides horizontal and vertical flip buttons |
| resizable | `boolean` | `true` | Allows dragging corner handles to resize the crop frame |
| emptyText | `string` | `'(localized)'` | Empty placeholder prompt (auto-localized unless overridden) |
| haptic | `boolean` | `true` | Enables light haptic feedback on ratio change, transform, and export |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:src | `(src: string)` | Emitted when the image source changes via picker or `setSource` |
| update:modelValue | `(src: string)` | Syncs `v-model` when the image source changes |
| update:ratio | `(ratio: string)` | Emitted when switching ratios or locking to `'1:1'` for `circleGuide` |
| update:circleGuide | `(enabled: boolean)` | Emitted when toggling `circleGuide` or auto-disabling it on non-`1:1` ratios |
| choose | `(path: string)` | Emitted with the selected temporary file path after built-in image picking |
| change | `(payload: { scale: number; flipX: boolean; flipY: boolean; rotation: number; cropWidth: number; cropHeight: number })` | Emitted after panning, zooming, rotating, flipping, resizing, or resetting |
| confirm | `(payload: { src: string; width: number; height: number })` | Emitted after Canvas 2D export succeeds with output image and logical crop dimensions |
| cancel | — | Emitted when the toolbar cancel button is tapped |
| error | `(message: string)` | Emitted when picking, image loading/decoding, or canvas export fails |

## Methods

| Method | Description |
| --- | --- |
| `setSource(src: string): void` | Programmatically sets the source image URL and emits `update:src` and `update:modelValue` |
| `chooseImage(): void` | Opens the album/camera picker for a single image (no-op when `allowChoose` is `false`) |
| `confirm(): void` | Triggers Canvas 2D crop export and delivers the result through `confirm` or `error` |
| `reset(): void` | Resets zoom, pan offset, rotation, flip state, and crop frame to defaults |
| `rotate(): void` | Rotates the current image 90 degrees clockwise |
