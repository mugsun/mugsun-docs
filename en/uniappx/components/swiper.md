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
  <!-- 实景图集与指示器 -->
  <ms-swiper :items="imageSlides" @change="onDotsChange" />
  <ms-swiper :items="imageSlides" :current="1" :height="156" effect="scale" navigation="dots-bar" />
  <ms-swiper :items="imageSlides" :current="2" :height="156" navigation="fraction" @change="onFractionChange" />
  <!-- 自定义卡片插槽与浅底样式 -->
  <ms-swiper :items="featureSlides" :height="120" navigation="dots-bar">
    <template #item="{ item, index }">
      <view>
        <view>
          <text>0{{ index + 1 }}</text>
        </view>
        <view>
          <text>{{ item.title }}</text>
          <text>{{ item.desc }}</text>
        </view>
      </view>
    </template>
  </ms-swiper>
  <ms-swiper :items="mutedSlides" :height="100" navigation="fraction" />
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
const featureSlides = [
  { title: '高帧率原生滑动', desc: '全端流畅跟手滑动，触底回弹与首尾衔接自然顺滑' } as Record<string, any>,
  { title: '五种导航器形态', desc: '圆点、长条、分式页码、切换按钮与无指示器自由切换' } as Record<string, any>,
  { title: '一键图集预览', desc: '开启大图预览后点击任意配图即可沉浸式缩放浏览' } as Record<string, any>,
] as Record<string, any>[]

const imageSlides = [
  { image: '/static/demo-cover-coast.jpg', label: '晨曦海岸' } as Record<string, any>,
  { image: '/static/demo-cover-city.jpg', label: '蓝调城市' } as Record<string, any>,
  { image: '/static/demo-cover-coffee.jpg', label: '午后手冲' } as Record<string, any>,
  { image: '/static/demo-cover-arch.jpg', label: '极简建筑' } as Record<string, any>,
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
| items | `Record<string, any>[]` | `[]` | Slides; each item can have `label`, `image` and `tone` (brand / success / warning / muted) |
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
