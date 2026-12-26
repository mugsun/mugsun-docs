---
title: Swiper
demo: pages/demo/display/swiper
---

# Swiper

`ms-swiper` is a carousel built from `items`; each slide is an image or a colored card with a label.

Bind the current slide with `v-model:current`. Indicators come as dots, a page fraction or previous/next controls.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 导航样式 -->
  <ms-swiper :items="slides" :height="148" @change="onDotsChange" />
  <ms-swiper :items="slides" :height="148" navigation="dots-bar" @change="onBarChange" />
  <ms-swiper :items="slides" :height="148" navigation="fraction" @change="onFractionChange" />
  <!-- 图片与无导航 -->
  <ms-swiper :items="imageSlides" :height="148" navigation="dots" />
  <ms-swiper :items="mutedSlides" :height="100" navigation="fraction" />
  <ms-swiper :items="slides" :height="100" navigation="none" />
  <!-- 自动播放与纵向 -->
  <ms-swiper :items="slides" :height="136" autoplay :interval="2400" @change="onAutoChange" />
  <ms-swiper :items="slides" :height="136" vertical @change="onVerticalChange" />
  <!-- 受控与程序化切页 -->
  <ms-swiper
    ref="ctrlSwiper"
    v-model:current="modelCurrent"
    :items="slides"
    :height="128"
    :loop="false"
    navigation="fraction"
  />
</template>

<script setup lang="ts">
const imageSlides = [
  { image: '/static/demo-cover.png', label: '封面一' } as Record<string, any>,
  { image: '/static/logo.png', label: '封面二' } as Record<string, any>,
] as Record<string, any>[]

const modelCurrent = ref(1)

const mutedSlides = [
  { label: '默认浅底 · 第一屏' } as Record<string, any>,
  { label: '默认浅底 · 第二屏' } as Record<string, any>,
] as Record<string, any>[]

const slides = [
  { label: '第一屏', tone: 'brand' } as Record<string, any>,
  { label: '第二屏', tone: 'success' } as Record<string, any>,
  { label: '第三屏', tone: 'warning' } as Record<string, any>,
] as Record<string, any>[]

function onDotsChange(current: number) : void {
  console.log('onDotsChange')
}

function onBarChange(current: number) : void {
  console.log('onBarChange')
}

function onFractionChange(current: number) : void {
  console.log('onFractionChange')
}

function onAutoChange(current: number) : void {
  console.log('onAutoChange')
}

function onVerticalChange(current: number) : void {
  console.log('onVerticalChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `UTSJSONObject[]` | `[]` | Slides; each item can have `label`, `image` and `tone` (brand / success / warning / muted) |
| current | `number` | `0` | Index of the current slide. Works with `v-model:current` |
| height | `number` | `160` | Height (px) |
| autoplay | `boolean` | `false` | Whether to play automatically |
| interval | `number` | `3000` | Autoplay interval (ms) |
| duration | `number` | `300` | Duration of the slide animation (ms) |
| loop | `boolean` | `true` | Whether to loop |
| vertical | `boolean` | `false` | Whether to slide vertically |
| navigation | `string` | `'dots'` | Indicator style: dots / dots-bar / fraction / controls / none |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `current: number` | Fires when the current slide changes; `current` is the new index |
| click | `index: number` | Fires when a slide is tapped; `index` is the tapped slide |
| update:current | `value: number` | Fires when the current slide changes; used by `v-model:current` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getCurrent(): number` | Returns the index of the current slide |
| `next()` | Goes to the next slide |
| `prev()` | Goes to the previous slide |
