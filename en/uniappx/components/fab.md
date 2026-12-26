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
    :actions="leftActions"
    @expand-change="onExpandChange"
    @action="onActionTap"
  />
  <ms-fab
    local
    inset="sm"
    position="bottom-right"
    expandable
    v-model:expanded="rightExpanded"
    icon="edit-line"
    :actions="rightActions"
    @expand-change="onRightExpandChange"
    @action="onActionTap"
  />
  <!-- 禁用状态 -->
  <ms-fab local inset="sm" position="bottom-right" disabled @click="onDisabledLeak" />
</template>

<script setup lang="ts">
const leftActions = [
  { key: 'add', text: '添加', icon: 'add-line' } as Record<string, any>,
  { key: 'star', text: '收藏', icon: 'star-line' } as Record<string, any>,
  { key: 'share', text: '分享', icon: 'share-line' } as Record<string, any>,
] as Record<string, any>[]

const modelExpanded = ref(false)

const rightActions = [
  { key: 'doc', text: '新建文档', icon: 'document-text' } as Record<string, any>,
  { key: 'import', text: '导入', icon: 'download-line' } as Record<string, any>,
  { key: 'archive', text: '归档', icon: 'lock-line', disabled: true } as Record<string, any>,
] as Record<string, any>[]

const rightExpanded = ref(true)

function onFabClick() : void {
  console.log('onFabClick')
}

function onExpandChange(next: boolean) : void {
  console.log('onExpandChange')
}

function onActionTap(payload: any) : void {
  console.log('onActionTap')
}

function onRightExpandChange(next: boolean): void {
  if (next) modelExpanded.value = false
}

function onDisabledLeak() : void {
  console.log('onDisabledLeak')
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
