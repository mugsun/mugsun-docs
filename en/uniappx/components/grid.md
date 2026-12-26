---
title: Grid
demo: pages/demo/nav/grid
---

# Grid

`ms-grid` is a grid container for [`ms-grid-item`](./grid-item) children, with 3, 4 or 5 columns per row.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与列数 -->
  <ms-grid>
    <ms-grid-item icon="home-3-line" text="首页" @click="onItemClick('首页')" />
    <ms-grid-item icon="search-line" text="搜索" dot @click="onItemClick('搜索')" />
    <ms-grid-item icon="notification-line" text="消息" :count="5" @click="onItemClick('消息')" />
    <ms-grid-item icon="settings-3-line" text="设置" @click="onItemClick('设置')" />
  </ms-grid>
  <ms-grid :column="3" border>
    <ms-grid-item icon="home-3-line" text="首页" description="常用入口" />
    <ms-grid-item icon="search-line" text="搜索" description="全局查找" />
    <ms-grid-item icon="settings-3-line" text="设置" description="偏好设置" />
  </ms-grid>
  <!-- 卡片风格与禁用 -->
  <ms-grid :column="3" border theme="card">
    <ms-grid-item icon="home-3-line" text="首页" />
    <ms-grid-item icon="image-line" text="相册" />
    <ms-grid-item icon="lock-line" text="已禁用" disabled @click="onItemClick('禁用误触')" />
    <ms-grid-item icon="search-line" text="搜索" />
    <ms-grid-item icon="notification-line" text="消息" />
    <ms-grid-item icon="apps-line" text="更多" />
  </ms-grid>
</template>

<script setup lang="ts">
function onItemClick(name: string) : void {
  console.log('onItemClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| column | `3 \| 4 \| 5` | `4` | Columns per row |
| border | `boolean` | `false` | Whether to show border |
| theme | `'default' \| 'card'` | `'default'` | Style: `default` is full-width, `card` is a card |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-grid-item` children here |
