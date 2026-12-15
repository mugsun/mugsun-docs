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
  <!-- 基础水印 -->
  <ms-watermark content="仅内部使用" density="md">
    <view>
      <text>业务卡片</text>
      <text>水印以指针穿透方式覆盖内容区，不影响正常点击与滚动。</text>
    </view>
  </ms-watermark>
  <!-- 密度与错位排布 -->
  <ms-watermark content="Mugsun" density="sm">
    <view>
      <text>紧凑密度（density="sm"）</text>
    </view>
  </ms-watermark>
  <ms-watermark content="错位" density="md" layout="stagger">
    <view>
      <text>奇数行错位排布（layout="stagger"）</text>
    </view>
  </ms-watermark>
  <ms-watermark content="稀疏" density="lg">
    <view>
      <text>稀疏密度（density="lg"）</text>
    </view>
  </ms-watermark>
</template>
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
