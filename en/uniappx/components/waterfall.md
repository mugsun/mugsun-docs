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
    @item-click="onItemClick"
    @image-error="onCoverError"
  />
  <!-- 均衡分列与按序轮转 -->
  <ms-waterfall
    :items="mixedItems"
    :column="2"
    :balance="modeIndex == 0"
    @item-click="onItemClick"
  />
  <!-- 自定义卡片插槽 -->
  <ms-waterfall :items="noteItems" :column="2" @item-click="onItemClick">
    <template #item="{ item }">
      <view>
        <ms-tag size="sm" :theme="item.tone" variant="light">{{ item.tag }}</ms-tag>
        <text>{{ item.title }}</text>
        <view>
          <text>{{ item.author }}</text>
          <text>{{ item.price }}</text>
        </view>
      </view>
    </template>
  </ms-waterfall>
  <!-- 三列与空态 -->
  <ms-waterfall :items="emptyItems" />
</template>

<script setup lang="ts">
const showBrokenCover = ref(false)

const coverItems = computed((): Record<string, any>[] => [
  { id: 'c1', title: '晨曦海湾漫游', desc: '清透海面与石灰岩崖壁', height: 184, coverHeight: 118, image: '/static/demo-cover-coast.jpg' },
  {
    id: 'c2',
    title: '光影极简建筑',
    desc: showBrokenCover.value ? '加载失败自动兜底占位' : '晴空下的弧形白色廊道',
    height: 158,
    coverHeight: 92,
    image: showBrokenCover.value ? '/static/__nonexistent_waterfall__.png' : '/static/demo-cover-arch.jpg',
  },
  { id: 'c3', title: '蓝调滨水天际', desc: '华灯初上的城市倒影', height: 168, coverHeight: 102, image: '/static/demo-cover-city.jpg' },
  { id: 'c4', title: '午后手冲咖啡', desc: '阳光斜照下的慢时光', height: 152, coverHeight: 86, image: '/static/demo-cover-coffee.jpg' },
] as Record<string, any>[])

const emptyItems = [] as Record<string, any>[]

const mixedItems = [
  { id: 'm1', title: '周末环岛骑行攻略', desc: '海岸公路与日落观景点推荐', height: 148 },
  { id: 'm2', title: '手冲研磨度笔记', desc: '浅烘豆萃取记录', height: 84 },
  { id: 'm3', title: '胶片调色预设', desc: '清透蓝调参数', height: 84 },
  { id: 'm4', title: '极简桌面光线布置', desc: '自然窗光与暖色台灯搭配', height: 116 },
  { id: 'm5', title: '通勤轻装清单', desc: '数码配件精简', height: 84 },
] as Record<string, any>[]

const modeIndex = ref(0)

const noteItems = [
  { id: 'n1', tag: '精选', tone: 'primary', title: '极简桌面搭建指南', author: '林屿', price: '¥129', height: 124 },
  { id: 'n2', tag: '好物', tone: 'success', title: '便携机械键盘实测', author: '陈默', price: '¥399', height: 104 },
  { id: 'n3', tag: '限时', tone: 'warning', title: '秋季咖啡手冲套装', author: '周安', price: '¥218', height: 112 },
  { id: 'n4', tag: '热卖', tone: 'danger', title: '降噪头戴耳机体验', author: '苏然', price: '¥899', height: 132 },
] as Record<string, any>[]

function onItemClick(key: string, index: number, raw?: Record<string, any>) : void {
  console.log('onItemClick')
}

function onCoverError(key: string, index: number) : void {
  console.log('onCoverError')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | List data |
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
