---
title: Indexbar
demo: pages/demo/nav/indexbar
---

# Indexbar

`ms-indexbar` is a grouped list with a side index. Tap or drag across the index characters to jump to a group.

Bind the current index with `v-model:current`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与跳转 -->
  <ms-indexbar
    ref="jumpBar"
    v-model:current="currentIndex"
    :items="cityItems"
    :height="280"
    @change="onBaseChange"
    @select="onBaseSelect"
    @click="onBaseClick"
  />
  <!-- 自定义索引 -->
  <ms-indexbar
    :items="customItems"
    :index-list="customKeys"
    :height="220"
    @select="onCustomSelect"
  />
  <!-- 禁用项与隐藏分组头 -->
  <ms-indexbar :items="disabledItems" :show-anchor="false" :show-tip="false" :height="180" @click="onDisabledClick" />
</template>

<script setup lang="ts">
const cityItems = [
  { index: 'B', label: '北京' } as Record<string, any>,
  { index: 'B', label: '保定' } as Record<string, any>,
  { index: 'C', label: '成都' } as Record<string, any>,
  { index: 'C', label: '长沙' } as Record<string, any>,
  { index: 'G', label: '广州' } as Record<string, any>,
  { index: 'G', label: '贵阳' } as Record<string, any>,
  { index: 'H', label: '杭州' } as Record<string, any>,
  { index: 'H', label: '合肥' } as Record<string, any>,
  { index: 'N', label: '南京' } as Record<string, any>,
  { index: 'S', label: '上海' } as Record<string, any>,
  { index: 'S', label: '苏州' } as Record<string, any>,
  { index: 'W', label: '武汉' } as Record<string, any>,
]

const currentIndex = ref('B')

const customItems = [
  { index: '热门', label: '北京' } as Record<string, any>,
  { index: '热门', label: '上海' } as Record<string, any>,
  { index: '华东', label: '杭州' } as Record<string, any>,
  { index: '华东', label: '南京' } as Record<string, any>,
  { index: '华南', label: '广州' } as Record<string, any>,
  { index: '西南', label: '成都' } as Record<string, any>,
]

const customKeys = [
  { key: '热门', label: '热' } as Record<string, any>,
  { key: '华东', label: '东' } as Record<string, any>,
  { key: '华南', label: '南' } as Record<string, any>,
  { key: '西南', label: '西' } as Record<string, any>,
]

const disabledItems = [
  { index: 'K', label: '昆明' } as Record<string, any>,
  { index: 'K', label: '停用城市', disabled: true } as Record<string, any>,
  { index: 'L', label: '兰州' } as Record<string, any>,
  { index: 'L', label: '洛阳', disabled: true } as Record<string, any>,
]

function onBaseChange(index: string): void {
  currentIndex.value = index
}

function onBaseSelect(index: string) : void {
  console.log('onBaseSelect')
}

function onBaseClick(payload: Record<string, any>) : void {
  console.log('onBaseClick')
}

function onCustomSelect(index: string) : void {
  console.log('onCustomSelect')
}

function onDisabledClick(payload: Record<string, any>) : void {
  console.log('onDisabledClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `UTSJSONObject[]` | `[]` | Rows; each item has `index` (its group), `label` and an optional `disabled`. Items with the same `index` form one group |
| current | `string` | `''` | Current index character; empty selects the first group. Works with `v-model:current` |
| indexList | `UTSJSONObject[]` | `[]` | Side index entries, each with `key` and `label`; derived from `items` when empty |
| height | `number` | `360` | Container height (px) |
| showTip | `boolean` | `true` | Whether to show the large hint bubble while dragging the side index |
| showAnchor | `boolean` | `true` | Whether to show group headers |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `index: string` | Fires when the current index switches, whether by scrolling the list, using the side index or calling `scrollToIndex` |
| select | `index: string` | Fires when the side index is tapped or dragged; `index` is the selected index character |
| click | `payload: UTSJSONObject` | Fires when a row is tapped; `payload` has `index`, `label` and `rowIndex`. Disabled rows do not fire |
| update:current | `value: string` | Fires when the current index switches; used by `v-model:current` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `scrollToIndex(index: string)` | Scrolls to the group of the given index |
| `getCurrent(): string` | Returns the current index character |
