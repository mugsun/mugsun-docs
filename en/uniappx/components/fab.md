---
title: Fab
demo: pages/demo/feedback/fab
---

# Fab

`ms-fab` is a floating action button fixed to a corner or the bottom center of the page. With `expandable` on, a tap expands a group of sub-actions.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础样式与定位 -->
  <ms-fab local inset="sm" position="bottom-left" text="新建" @click="onFabClick" />
  <ms-fab local inset="sm" position="bottom-right" @click="onFabClick" />
  <ms-fab local inset="sm" position="bottom-center" icon="customer-service-line" text="客服" @click="onFabClick" />
  <!-- 可展开菜单 -->
  <ms-fab
    local
    inset="sm"
    position="bottom-left"
    expandable
    v-model:expanded="modelExpanded"
    @expand-change="onExpandChange"
  >
    <text @click="onMenuTap('添加')">添加</text>
    <text @click="onMenuTap('收藏')">收藏</text>
    <text @click="onMenuTap('分享')">分享</text>
  </ms-fab>
  <ms-fab local inset="sm" position="bottom-right" expandable :expanded="true" icon="edit-line">
    <text @click="onMenuTap('新建文档')">新建文档</text>
    <text @click="onMenuTap('导入')">导入</text>
  </ms-fab>
  <!-- 禁用状态 -->
  <ms-fab local inset="sm" position="bottom-right" disabled @click="onFabClick" />
</template>

<script setup lang="ts">
const modelExpanded = ref(false)

function onFabClick() : void {
  console.log('onFabClick')
}

function onExpandChange(next: boolean) : void {
  console.log('onExpandChange')
}

function onMenuTap(label: string) : void {
  console.log('onMenuTap')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| icon | `string` | `'add-line'` | Icon name (icons.uts) |
| text | `string` | `''` | Label beside the primary button; empty = icon only |
| position | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left' \| 'bottom-center'` | `'bottom-right'` | Position |
| inset | `'sm' \| 'md' \| 'lg'` | `'md'` | Distance from the screen edge |
| expandable | `boolean` | `false` | Whether sub-actions can expand |
| expanded | `boolean` | `false` | Whether expanded; works with `v-model:expanded` |
| local | `boolean` | `false` | Position relative to the parent instead of fixed to the screen |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the button is tapped; not fired while disabled |
| expand-change | `expanded: boolean` | Fires when the panel expands or collapses |
| update:expanded | `value: boolean` | Fires when the panel expands or collapses; used by `v-model:expanded` |

## Slots

| Slot | Description |
| --- | --- |
| default | Sub-actions shown when expanded |
