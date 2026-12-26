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
  <!-- 内容类型 -->
  <ms-avatar :src="demoSrc" />
  <ms-avatar text="Mug" />
  <ms-avatar />
  <!-- 形状与尺寸 -->
  <ms-avatar :src="demoSrc" shape="circle" />
  <ms-avatar :src="demoSrc" shape="round" />
  <ms-avatar :src="demoSrc" shape="square" />
  <!-- 点击与坏图回退 -->
  <ms-avatar text="点" @click="onAvatarClick" />
  <ms-avatar src="/static/not-exist.png" text="退" @error="onAvatarError" />
  <ms-avatar src="/static/not-exist.png" @error="onAvatarError" />
</template>

<script setup lang="ts">
const demoSrc = '/static/logo.png'

function onAvatarClick() : void {
  console.log('onAvatarClick')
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
