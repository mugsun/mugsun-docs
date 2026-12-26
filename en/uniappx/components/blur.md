---
title: Blur
demo: pages/demo/media/blur
---

# Blur

`ms-blur` is a frosted overlay with a translucent tint in light and dark strengths. It is meant for functional masks on sheets, toolbars and image captions, not for decorative glassmorphism.

This is an optional plugin. Install `uni_modules/ms-blur` separately; it does not depend on `ms-ui` and works on its own.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 浅色与深色 -->
  <ms-blur :blur="blur" tint="light" :radius="12">
    <text>工具条底衬</text>
    <text>模糊半径 {{ blur }}px</text>
  </ms-blur>
  <ms-blur :blur="blur" tint="dark" :radius="12" :opacity="0.7">
    <text>深色底衬</text>
    <text>用于图片上的说明条</text>
  </ms-blur>
  <!-- 强度与透明度 -->
  <ms-blur :blur="4" tint="light" :opacity="0.55" :radius="8" :padding="8">
    <text>轻度模糊 4 · 透明度 0.55</text>
  </ms-blur>
  <ms-blur :blur="28" tint="dark" :opacity="0.75" :radius="20" :padding="10">
    <text>强模糊 28 · 大圆角 20</text>
  </ms-blur>
</template>

<script setup lang="ts">
const blur = ref(12)
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| blur | `number` | `12` | Blur radius (px); takes effect on Web and mini programs |
| tint | `string` | `'light'` | Tint: light / dark |
| opacity | `number` | `0.85` | Tint opacity, from 0 to 1 |
| radius | `number` | `0` | Border radius (px) |
| padding | `number` | `12` | Padding (px) |

## Slots

| Slot | Description |
| --- | --- |
| default | Content placed on the overlay |
