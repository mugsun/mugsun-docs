---
title: Skeleton
demo: pages/demo/display/skeleton
---

# Skeleton

`ms-skeleton` is a loading skeleton. It shows placeholder shapes while loading, and the default slot content when `loading` is `false`.

Pick the placeholder shape with `theme`; a flashing effect is optional.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 加载态无缝切换 -->
  <ms-skeleton :loading="skLoading" theme="card" :row="2" animation="flashed">
    <view>
      <ms-avatar text="M" tone="primary" />
      <view>
        <text>真实内容已就绪</text>
        <text>内容加载完成后，平滑淡入真实卡片。</text>
      </view>
    </view>
  </ms-skeleton>
  <!-- 基础形态 -->
  <ms-skeleton theme="avatar" />
  <ms-skeleton />
  <ms-skeleton theme="image" />
  <!-- 卡片、列表与微光扫光波 -->
  <ms-skeleton theme="card" :row="3" animation="gradient" />
  <ms-skeleton theme="list" :row="2" avatar-shape="round" animation="flashed" />
  <ms-skeleton theme="image" animation="flashed" />
  <!-- 自定义行列骨架 -->
  <ms-skeleton :row-col="customRowCol" animation="gradient" />
</template>

<script setup lang="ts">
const customRowCol = [
  [{ width: '36%', height: '18px' }, { width: '24%', height: '18px' }],
  [{ width: '100%', height: '14px' }],
  [{ width: '68%', height: '14px' }],
] as any[]

const skLoading = ref(true)
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| loading | `boolean` | `true` | Whether loading |
| delay | `number` | `0` | Delay before the skeleton appears (ms), to avoid a flash when loading is quick |
| theme | `'avatar' \| 'image' \| 'text' \| 'paragraph' \| 'card'` | `'text'` | Placeholder shape: avatar / image / text / paragraph / card |
| animation | `'none' \| 'flashed'` | `'none'` | Animation: none / flashed |
| row | `number` | `0` | Number of lines for text and paragraph shapes; `0` uses the default |

## Slots

| Slot | Description |
| --- | --- |
| default | Content shown once loading is done |
