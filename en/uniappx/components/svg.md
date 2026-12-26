---
title: Svg
demo: pages/demo/media/svg
---

# Svg

`ms-svg` displays vector graphics by rendering SVG with the official `<image>` in a fixed-size container. It supports inline SVG source and recoloring.

This is an optional plugin. Install `uni_modules/ms-svg` separately; it depends on `ms-ui`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 源码与静态路径 -->
  <ms-svg
    :source="check"
    :size="32"
    :color="tint"
    alt="确认矢量图标"
    pressable
    haptic
    @load="onLoad"
    @error="onError"
    @click="onSvgPress"
  />
  <ms-svg :source="star" :size="32" color="#f59e0b" />
  <ms-svg src="/static/demo-vector.svg" :size="32" />
  <!-- 尺寸、着色与缩放模式 -->
  <ms-svg :source="check" :size="16" :color="tint" />
  <ms-svg :source="check" :size="24" :color="tint" />
  <ms-svg :source="check" :size="32" :color="tint" />
</template>

<script setup lang="ts">
const check =

const star =

const tint = ref('#2563eb')

function onLoad(payload: Record<string, any>) : void {
  console.log('onLoad')
}

function onError(_payload: Record<string, any>) : void {
  console.log('onError')
}

function onSvgPress() : void {
  console.log('onSvgPress')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Image URL: a path under `/static/` or an http(s) URL |
| source | `string` | `''` | Inline SVG source; takes precedence over `src` |
| size | `number` | `24` | Side length (px) |
| width | `number` | `0` | Width (px); overrides `size` when above 0 |
| height | `number` | `0` | Height (px); overrides `size` when above 0 |
| color | `string` | `''` | Color that replaces `currentColor` in the inline source |
| mode | `string` | `'aspectFit'` | Scaling mode: scaleToFill / aspectFit / aspectFill |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| load | `payload: Record<string, any>` | Fires when the image has loaded; `payload` has `width` and `height` |
| error | `payload: Record<string, any>` | Fires when loading fails; `payload.errMsg` is the error message |
