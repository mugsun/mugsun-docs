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
    :height="240"
    @change="onBaseChange"
  >
    <text>{{ baseTitle }}</text>
    <text>当前处于「{{ baseTitle }}」分类内容区，点击左侧导航切换。</text>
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
    <text>禁用项不可点击，状态态样自动降对比。</text>
  </ms-sidebar>
</template>

<script setup lang="ts">
const badgeIndex = ref(0)

const badgeItems = [
  { label: '推荐', icon: 'home-3-line', badge: 'Hot' } as Record<string, any>,
  { label: '消息', icon: 'megaphone-line', count: 6 } as Record<string, any>,
  { label: '动态', icon: 'search-line', dot: true } as Record<string, any>,
  { label: '我的', icon: 'user-3-fill' } as Record<string, any>,
] as Record<string, any>[]

const baseIndex = ref(0)

const baseItems = [
  { label: '选项一' } as Record<string, any>,
  { label: '选项二' } as Record<string, any>,
  { label: '选项三' } as Record<string, any>,
  { label: '选项四' } as Record<string, any>,
] as Record<string, any>[]

const disabledIndex = ref(0)

const disabledItems = [
  { label: '可选一' } as Record<string, any>,
  { label: '已停用', disabled: true } as Record<string, any>,
  { label: '可选二' } as Record<string, any>,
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
| items | `UTSJSONObject[]` | `[]` | Categories; each item has `label` and optional `icon` / `count` / `badge` / `dot` / `disabled` |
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
