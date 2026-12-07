---
title: Image
demo: pages/demo/basic/image
---

# Image

`ms-image` wraps the native `<image>` with loading and failure placeholders, aspect-ratio sizing and built-in full-screen preview.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Out-of-the-box and tap-to-preview -->
  <ms-image :src="coverImg" />
  <ms-image :src="coverImg" shape="round" preview />
  <ms-image :src="avatarImg" shape="circle" preview />

  <!-- Full-width 16:9 and fixed-width aspect ratio -->
  <ms-image :src="coverImg" block ratio="16:9" shape="round" preview />
  <ms-image :src="cropImg" width="120px" ratio="4:3" shape="round" />

  <!-- Multi-image preview gallery -->
  <ms-image
    v-for="(item, idx) in gallery"
    :key="idx"
    :src="item"
    :preview-urls="gallery"
    width="88px"
    height="88px"
    shape="round"
    preview
  />
</template>

<script setup lang="ts">
const coverImg = '/static/demo-cover.png'
const cropImg = '/static/demo-crop.png'
const avatarImg = '/static/brand/avatar-240.png'
const gallery = [coverImg, cropImg, avatarImg]
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Image URL |
| mode | `string` | `'aspectFill'` | Scaling and cropping mode, same as `mode` on the native `image` |
| shape | `'square' \| 'round' \| 'circle'` | `'square'` | Shape |
| width | `string` | `'72px'` | Width, a string with a unit |
| height | `string` | `'72px'` | Height, a string with a unit; calculated automatically when `ratio` is set |
| block | `boolean` | `false` | Full width (equivalent to `width="100%"`, commonly paired with `ratio`) |
| ratio | `string` | `''` | Aspect ratio (e.g. `'16:9'` / `'4:3'` / `'1:1'`) to calculate height automatically |
| preview | `boolean` | `false` | Automatically calls `uni.previewImage` on tap |
| previewUrls | `string[]` | `[]` | Image list for gallery preview; previews current `src` when empty |
| lazy | `boolean` | `false` | Whether lazy-load |
| showMenuByLongpress | `boolean` | `false` | Long-press mini program code menu; WeChat mini program only |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| load | `e: UniImageLoadEvent` | Fires when the image has loaded |
| error | `e: UniImageErrorEvent` | Fires when the image fails to load |
| click | — | Fires when the image is tapped |

## Slots

| Slot | Description |
| --- | --- |
| loading | Custom placeholder while loading |
| error | Custom placeholder on failure |
