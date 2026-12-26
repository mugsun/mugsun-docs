---
title: Sidebar
demo: pages/demo/nav/sidebar
---

# Sidebar

`ms-sidebar` is a side category navigation: a category list built from `items` on the left, and the default slot content on the right.

Bind the index of the current item with `v-model:value`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-sidebar
    v-model:value="baseIndex"
    :items="baseItems"
    @change="onBaseChange"
  >
    <text>{{ baseTitle }}</text>
    <text>{{ baseDesc }}</text>
  </ms-sidebar>
  <!-- 图标与徽标 -->
  <ms-sidebar
    v-model:value="badgeIndex"
    :items="badgeItems"
    :height="240"
    @change="onBadgeChange"
  >
    <text>{{ badgeTitle }}</text>
    <text>支持前置图标、数字计数、文字标签与红点提醒。</text>
  </ms-sidebar>
  <!-- 含禁用项 -->
  <ms-sidebar
    v-model:value="disabledIndex"
    :items="disabledItems"
    :height="200"
    @change="onDisabledChange"
  >
    <text>{{ disabledTitle }}</text>
    <text>禁用项不可点击，状态样式自动降对比。</text>
  </ms-sidebar>
</template>

<script setup lang="ts">
const badgeIndex = ref(0)

const badgeItems = [
  { label: '推荐', icon: 'home', activeIcon: 'home-fill', badge: 'Hot' } as Record<string, any>,
  { label: '消息', icon: 'megaphone', activeIcon: 'megaphone-fill', count: 6 } as Record<string, any>,
  { label: '动态', icon: 'compass', activeIcon: 'compass-fill', dot: true } as Record<string, any>,
  { label: '我的', icon: 'person', activeIcon: 'person-fill' } as Record<string, any>,
] as Record<string, any>[]

const baseIndex = ref(0)

const baseItems = [
  { label: '精选推荐' } as Record<string, any>,
  { label: '数码影音' } as Record<string, any>,
  { label: '家居生活' } as Record<string, any>,
  { label: '户外出行' } as Record<string, any>,
] as Record<string, any>[]

const disabledIndex = ref(0)

const disabledItems = [
  { label: '常用分类' } as Record<string, any>,
  { label: '已停用', disabled: true } as Record<string, any>,
  { label: '拓展配件' } as Record<string, any>,
] as Record<string, any>[]

function onBaseChange(index: number) : void {
  console.log('onBaseChange')
}

function onBadgeChange(index: number) : void {
  console.log('onBadgeChange')
}

function onDisabledChange(index: number) : void {
  console.log('onDisabledChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `number` | `0` | Index of the selected item. Works with `v-model:value` |
| items | `Record<string, any>[]` | `[]` | Categories; each item has `label` and optional `icon` / `count` / `badge` / `dot` / `disabled` |
| height | `number` | `320` | Component height (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `index: number` | Fires when the selection changes; `index` is the newly selected item |
| click | `index: number` | Fires when any enabled item is tapped, the current one included |
| update:value | `index: number` | Fires when the selection changes; used by `v-model:value` |

## Slots

| Slot | Description |
| --- | --- |
| default | Content area on the right |
