---
title: Swiper Fx
demo: pages/demo/display/swiper-fx
---

# Swiper Fx

`ms-swiper-fx` is a data-driven carousel with transition effects. Each entry in `list` supports `image`, `color` and `label`.

Pick the transition with `effect`, and bind the current slide with `v-model:current`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 切换动效 -->
  <ms-swiper-fx
    :list="list"
    :effect="effectName"
    :height="160"
    autoplay
    :interval="3500"
    @change="onChange"
    @click="onClick"
  />
  <!-- 默认主题底色与指定初项 -->
  <ms-swiper-fx
    :list="plainList"
    effect="slide"
    :current="1"
    :autoplay="false"
    :height="110"
  />
</template>

<script setup lang="ts">
type FxEffect = 'fade' | 'slide' | 'zoom' | 'scale-slide'

const effectName = ref('fade' as FxEffect)

const list = ref([
  { color: '#64748b', label: '卡片一' } as Record<string, any>,
  { color: '#0f766e', label: '卡片二' } as Record<string, any>,
  { color: '#b45309', label: '卡片三' } as Record<string, any>,
] as Record<string, any>[])

const plainList = [
  { label: '默认主题底色 · 一' } as Record<string, any>,
  { label: '默认主题底色 · 二' } as Record<string, any>,
] as Record<string, any>[]

function onChange(i: number) : void {
  console.log('onChange')
}

function onClick(i: number) : void {
  console.log('onClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `UTSJSONObject[]` | `[]` | Slides; each item can have `image`, `color` and `label` |
| effect | `'fade' \| 'slide' \| 'zoom' \| 'scale-slide'` | `'fade'` | Transition effect: fade / slide / zoom / scale-slide |
| current | `number` | `0` | Index of the current slide. Works with `v-model:current` |
| height | `number` | `160` | Height (px) |
| autoplay | `boolean` | `true` | Whether to autoplay |
| interval | `number` | `3500` | Autoplay interval (ms) |
| duration | `number` | `600` | Duration of the transition (ms) |
| loop | `boolean` | `true` | Whether to loop |
| showDots | `boolean` | `true` | Whether to show indicator dots; tapping a dot switches to that slide |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `index: number` | Fires when the current slide changes; `index` is the new index |
| click | `index: number` | Fires when a slide is tapped; `index` is the tapped slide |
| update:current | `value: number` | Fires when the current slide changes; used by `v-model:current` |
