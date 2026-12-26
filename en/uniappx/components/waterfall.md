---
title: Waterfall
demo: pages/demo/display/waterfall
---

# Waterfall

`ms-waterfall` is a masonry layout. It assigns items to columns by the height each one declares, and items can have a cover image.

Heights must come with the data; the component does not measure the rendered content.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 两列图文瀑布流 -->
  <ms-waterfall
    :items="coverItems"
    :column="2"
    @item-click="onItemClick"
  />
  <!-- 均衡分列与按序轮转 -->
  <ms-waterfall
    :items="mixedItems"
    :column="2"
    :balance="modeIndex == 0"
    @item-click="onItemClick"
  />
  <!-- 三列与空态 -->
  <ms-waterfall :items="emptyItems" empty-text="暂无瀑布流内容" />
</template>

<script setup lang="ts">
const coverItems = [
  { id: 'c1', title: '城市夜景', desc: '封面高度 108', height: 172, coverHeight: 108, image: '/static/demo-cover.png' },
  { id: 'c2', title: '山间清晨', desc: '封面高度 76', height: 140, coverHeight: 76, image: '/static/demo-crop.png' },
  { id: 'c3', title: '海岸线日落', desc: '封面高度 92', height: 156, coverHeight: 92, image: '/static/demo-cover.png' },
  { id: 'c4', title: '林间小径', desc: '封面高度 68', height: 132, coverHeight: 68, image: '/static/demo-crop.png' },
] as Record<string, any>[]

const emptyItems = [] as Record<string, any>[]

const mixedItems = [
  { id: 'm1', title: '长卡片', desc: '高度 156', height: 156 },
  { id: 'm2', title: '短卡片 1', desc: '高度 76', height: 76 },
  { id: 'm3', title: '短卡片 2', desc: '高度 76', height: 76 },
  { id: 'm4', title: '中卡片', desc: '高度 116', height: 116 },
  { id: 'm5', title: '短卡片 3', desc: '高度 76', height: 76 },
] as Record<string, any>[]

const modeIndex = ref(0)

function onItemClick(key: string, index: number) : void {
  console.log('onItemClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `UTSJSONObject[]` | `[]` | List data |
| column | `number` | `2` | Column count |
| balance | `boolean` | `true` | Whether to put each item into the shortest column; with `false` items go to the columns in turn |
| itemHeight | `number` | `120` | Default height when an item declares none (px) |
| titleKey | `string` | `'title'` | Title field name |
| descKey | `string` | `'desc'` | Description field name |
| heightKey | `string` | `'height'` | Height field name |
| imageKey | `string` | `'image'` | Field name of the cover image |
| coverHeightKey | `string` | `'coverHeight'` | Cover height field name |
| keyField | `string` | `'id'` | Field that uniquely identifies an item |
| emptyText | `string` | `'暂无数据'` | Text shown when there is no data; the default is Chinese for "No data" |
| coverHeight | `number` | `88` | Default cover height when an item has an image but declares no cover height (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| item-click | `key: string, index: number` | Fires when an item is tapped, with its key and index |

## Slots

| Slot | Description |
| --- | --- |
| empty | Custom content when there is no data; by default [`ms-empty`](./empty) with `emptyText` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getColumnHeights(): number[]` | Returns the total height of each column (px) |
