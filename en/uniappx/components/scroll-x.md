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
  <!-- 默认样式 -->
  <ms-scroll-x>
    <ms-scroll-x-item
      v-for="(item, idx) in serviceEntries"
      :key="'def-' + item.label"
      :last="idx == serviceEntries.length - 1"
    >
      <view>
        <ms-icon :name="item.icon" size="md" tone="primary" :pressable="false" />
        <text>{{ item.label }}</text>
      </view>
    </ms-scroll-x-item>
  </ms-scroll-x>
  <!-- 按钮联动平滑滚动 -->
  <ms-scroll-x ref="ctrlScroll" scroll-with-animation @scroll="onScroll">
    <ms-scroll-x-item
      v-for="(item, idx) in quickEntries"
      :key="item.label"
      :last="idx == quickEntries.length - 1"
    >
      <view>
        <ms-icon :name="item.icon" size="md" tone="primary" :pressable="false" />
        <text>{{ item.label }}</text>
      </view>
    </ms-scroll-x-item>
  </ms-scroll-x>
  <!-- 紧凑间距与通栏对称留白 -->
  <ms-scroll-x gap="sm" :indicator="false">
    <ms-scroll-x-item
      v-for="item in filterTags"
      :key="'sm-' + item"
      clickable
      custom-class="demo-chip-host"
      :aria-label="item"
      @click="onSelectTag(item)"
    >
      <view :class="selectedTag == item ? 'demo-chip demo-chip--active' : 'demo-chip'">
        <text :class="selectedTag == item ? 'demo-chip-text demo-chip-text--active' : 'demo-chip-text'">{{ item }}</text>
      </view>
    </ms-scroll-x-item>
  </ms-scroll-x>
</template>

<script setup lang="ts">
type QuickEntry = {
  label: string
  icon: string
}

const filterTags = ['全部', '效率工具', '金融服务', '智能出行', '影音娱乐', '开发者'] as string[]

const quickEntries: QuickEntry[] = [
  { label: '精选推荐', icon: 'star-line' },
  { label: '新品首发', icon: 'flashlight-line' },
  { label: '限时秒杀', icon: 'time-line' },
  { label: '会员专享', icon: 'gift-line' },
  { label: '我的订单', icon: 'document-text' },
  { label: '消息中心', icon: 'notifications' },
]

const selectedTag = ref('全部')

const serviceEntries: QuickEntry[] = [
  { label: '钱包账单', icon: 'wallet' },
  { label: '发票报销', icon: 'receipt' },
  { label: '日程安排', icon: 'calendar' },
  { label: '附近探索', icon: 'compass' },
  { label: '安全保障', icon: 'shield-checkmark' },
  { label: '在线客服', icon: 'headset' },
]

function onScroll() : void {
  console.log('onScroll')
}

function onSelectTag(tag: string) : void {
  console.log('onSelectTag')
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
