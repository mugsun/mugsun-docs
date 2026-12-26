---
title: Scroll X Item 横向滚动项
demo: pages/demo/display/scroll-x
---

# Scroll X Item 横向滚动项

`ms-scroll-x-item` 是 [`ms-scroll-x`](./scroll-x) 的子项，宽度由内容决定，间距跟随 `ms-scroll-x` 的 `gap`。

## 基础用法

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

这个组件没有属性。

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 子项内容 |
