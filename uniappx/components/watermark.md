---
title: Watermark 水印
demo: pages/demo/display/watermark
---

# Watermark 水印

`ms-watermark` 在一块区域上铺满文字水印。把内容放进默认插槽，水印会盖在内容上方，不影响点击。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `'Mugsun'` | 水印文字 |
| density | `string` | `'md'` | 疏密程度：sm 较密 / md / lg 较疏 |
| layout | `string` | `'rectangular'` | 排列方式：rectangular 对齐排列 / stagger 隔行错开 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 要加水印的内容 |
