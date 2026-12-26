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
    :current="1"
  />
  <!-- 左右切换与箭头控制 -->
  <ms-swiper-fx
    ref="ctrlRef"
    :list="ctrlList"
    effect="zoom"
    :height="136"
    show-arrows
    @change="onCtrlChange"
  />
  <!-- 自定义卡片内容 -->
  <ms-swiper-fx :list="slotList" effect="scale-slide" :height="144">
    <template #item="{ item }">
      <view>
        <ms-tag size="sm" theme="primary" variant="light">{{ item.tag }}</ms-tag>
        <text>{{ item.title }}</text>
        <text>{{ item.desc }}</text>
      </view>
    </template>
  </ms-swiper-fx>
</template>

<script setup lang="ts">
type FxEffect = 'fade' | 'slide' | 'zoom' | 'scale-slide'

const ctrlList: Record<string, any>[] = [
  { color: '#1d4ed8', label: '缩放页 · 0' } as Record<string, any>,
  { color: '#0f766e', label: '缩放页 · 1' } as Record<string, any>,
  { color: '#7c3aed', label: '缩放页 · 2' } as Record<string, any>,
] as Record<string, any>[]

const effectName = ref<FxEffect>('fade')

const list = ref<Record<string, any>[]>([
  { color: '#475569', label: '精选主题 · 一' } as Record<string, any>,
  { color: '#0f766e', label: '精选主题 · 二' } as Record<string, any>,
  { color: '#b45309', label: '精选主题 · 三' } as Record<string, any>,
] as Record<string, any>[])

const plainList: Record<string, any>[] = [
  { label: '默认主题底色 · 一' } as Record<string, any>,
  { label: '默认主题底色 · 二' } as Record<string, any>,
] as Record<string, any>[]

const slotList: Record<string, any>[] = [
  { tag: '新品', title: '跨端组件体验升级', desc: '支持暗黑主题与蒸汽模式原生渲染' } as Record<string, any>,
  { tag: '活动', title: '开发者共创计划', desc: '提交场景案例即可获取设计系统套件' } as Record<string, any>,
] as Record<string, any>[]

function onChange(i: number) : void {
  console.log('onChange')
}

function onClick(i: number) : void {
  console.log('onClick')
}

function onCtrlChange(i: number) : void {
  console.log('onCtrlChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | Slides; each item can have `image`, `color` and `label` |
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
