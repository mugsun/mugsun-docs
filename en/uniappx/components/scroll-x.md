---
title: Scroll X
demo: pages/demo/display/scroll-x
---

# Scroll X

`ms-scroll-x` is a horizontal scroll container with a progress bar at the bottom. Wrap each item in [`ms-scroll-x-item`](./scroll-x-item).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与命令式滚动 -->
  <ms-scroll-x ref="ctrlScroll" scroll-with-animation @scroll="onScroll">
    <ms-scroll-x-item v-for="item in baseItems" :key="item">
      <view>
        <text>{{ item }}</text>
      </view>
    </ms-scroll-x-item>
  </ms-scroll-x>
  <!-- 间距与隐藏指示器 -->
  <ms-scroll-x gap="sm" :indicator="false">
    <ms-scroll-x-item v-for="item in baseItems" :key="'sm-' + item">
      <view>
        <text>{{ item }}</text>
      </view>
    </ms-scroll-x-item>
  </ms-scroll-x>
  <ms-scroll-x gap="lg" inset :indicator="false">
    <ms-scroll-x-item v-for="item in baseItems" :key="'lg-' + item">
      <view>
        <text>{{ item }}</text>
      </view>
    </ms-scroll-x-item>
  </ms-scroll-x>
</template>

<script setup lang="ts">
const baseItems = ['卡片一', '卡片二', '卡片三', '卡片四', '卡片五', '卡片六'] as string[]

function onScroll() : void {
  console.log('onScroll')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| indicator | `boolean` | `true` | Whether to show the progress bar at the bottom |
| gap | `'sm' \| 'md' \| 'lg'` | `'md'` | Gap between items: sm / md / lg |
| inset | `boolean` | `false` | Whether to leave a margin before the first item and after the last |
| showScrollbar | `boolean` | `false` | Whether to show the native scrollbar |
| scrollWithAnimation | `boolean` | `false` | Whether `scrollTo` scrolls with animation |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| scroll | `e: UniScrollEvent` | Fires while scrolling |
| scrolltoupper | `e: UniScrollToUpperEvent` | Fires when scrolled to the far left |
| scrolltolower | `e: UniScrollToLowerEvent` | Fires when scrolled to the far right |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-scroll-x-item` children here; they are already laid out in a row |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `scrollTo(left: number)` | Scrolls to the given horizontal position (px) |
| `getScrollLeft(): number` | Returns the current horizontal scroll position (px) |
