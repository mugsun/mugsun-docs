---
title: Avatar
demo: pages/demo/display/avatar
---

# Avatar

`ms-avatar` displays a single avatar, which can be an image, text or an icon.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 内容类型与语义色调 -->
  <ms-avatar :src="demoSrc" />
  <ms-avatar text="mug" tone="primary" />
  <ms-avatar text="林" tone="success" />
  <!-- 形状与尺寸 -->
  <ms-avatar :src="coverSrc" shape="circle" />
  <ms-avatar :src="coverSrc" shape="round" />
  <ms-avatar :src="coverSrc" shape="square" />
  <!-- 点击与坏图回退 -->
  <ms-avatar text="点" tone="primary" clickable @click="onAvatarClick" />
  <ms-avatar :src="coverSrc" preview @click="onPreviewClick" />
  <ms-avatar src="/static/not-exist.png" text="退" tone="danger" @error="onAvatarError" />
</template>

<script setup lang="ts">
const coverSrc = '/static/demo-avatar-2.jpg'

const demoSrc = '/static/demo-avatar-1.jpg'

function onAvatarClick() : void {
  console.log('onAvatarClick')
}

function onPreviewClick() : void {
  console.log('onPreviewClick')
}

function onAvatarError() : void {
  console.log('onAvatarError')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Avatar image URL |
| text | `string` | `''` | Text when there is no image |
| icon | `string` | `''` | Icon when there is no image and no text |
| shape | `'circle' \| 'round' \| 'square'` | `'circle'` | Shape: `circle`, `round` (rounded corners), or `square` |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size tier |
| mode | `string` | `'aspectFill'` | Image mode (e.g. aspectFill) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the avatar is tapped |
| error | — | Fires when the image fails to load; the avatar then falls back to the text or the icon |
