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
  <!-- 基础形态 -->
  <ms-skeleton theme="avatar" />
  <ms-skeleton theme="text" />
  <ms-skeleton theme="image" />
  <!-- 卡片与呼吸动效 -->
  <ms-skeleton theme="card" :row="3" animation="flashed" />
  <ms-skeleton theme="image" animation="flashed" />
  <ms-skeleton theme="image" animation="flashed" />
  <!-- 加载态切换 -->
  <ms-skeleton :loading="skLoading" theme="card" :row="2" animation="flashed">
    <view>
      <ms-avatar text="M" />
      <view>
        <text>真实内容已就绪</text>
        <text>当 loading 为 false 时无缝切入默认插槽。</text>
      </view>
    </view>
  </ms-skeleton>
</template>

<script setup lang="ts">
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
