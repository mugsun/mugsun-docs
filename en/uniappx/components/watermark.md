---
title: Watermark
demo: pages/demo/display/watermark
---

# Watermark

`ms-watermark` tiles a text watermark over an area. Put the content in the default slot; the watermark sits on top of it and does not block taps.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-watermark>
    <view>
      <text>默认水印</text>
      <text>开箱即可在内容区铺开斜向防泄密文字水印。</text>
    </view>
  </ms-watermark>
  <ms-watermark content="仅内部使用" sub-content="工号 1024 · 2026">
    <view>
      <text>业务卡片</text>
      <text>支持双行防泄密文案，悬浮覆盖内容区，不影响正常点击与滚动。</text>
    </view>
  </ms-watermark>
  <ms-watermark content="Mugsun 内部" :sub-content="liveSub" :density="liveDensity" :layout="liveLayout">
    <view>
      <text>实时排布预览</text>
      <text>密度：{{ densityLabels[densityIdx] }} · 排布：{{ liveLayout == 'stagger' ? '砖墙错位' : '标准矩形' }}</text>
    </view>
  </ms-watermark>
  <ms-watermark content="Mugsun" density="sm">
    <view>
      <text>紧凑密度</text>
    </view>
  </ms-watermark>
  <ms-watermark content="错位" density="md" layout="stagger">
    <view>
      <text>奇数行错位排布</text>
    </view>
  </ms-watermark>
</template>

<script setup lang="ts">
const densityIdx = ref(1)

const densityValues = ['sm', 'md', 'lg']

const liveDensity = computed((): string => densityValues[densityIdx.value])

const liveLayout = ref<'rectangular' | 'stagger'>('rectangular')

const liveSub = computed((): string => (liveLayout.value == 'stagger' ? '错位排布' : '矩形排布'))
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | `'Mugsun'` | Watermark text |
| density | `string` | `'md'` | Density: sm (dense) / md / lg (sparse) |
| layout | `string` | `'rectangular'` | Layout: rectangular (aligned) / stagger (every other row shifted) |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to watermark |
