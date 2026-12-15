---
title: Waterfall 瀑布流
demo: pages/demo/display/waterfall
---

# Waterfall 瀑布流

`ms-waterfall` 是瀑布流布局，按每一项声明的高度把它们分到各列，可以带封面图。

高度需要在数据里给出，组件不会测量内容的实际高度。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `UTSJSONObject[]` | `[]` | 列表数据 |
| column | `number` | `2` | 列数 |
| balance | `boolean` | `true` | 是否把每一项放进当前最矮的一列，`false` 时按顺序轮流放 |
| itemHeight | `number` | `120` | 数据里没有高度时使用的默认高度（px） |
| titleKey | `string` | `'title'` | 标题字段名 |
| descKey | `string` | `'desc'` | 描述字段名 |
| heightKey | `string` | `'height'` | 高度字段名 |
| imageKey | `string` | `'image'` | 封面图字段名 |
| coverHeightKey | `string` | `'coverHeight'` | 封面高度字段名 |
| keyField | `string` | `'id'` | 每一项的唯一标识字段名 |
| emptyText | `string` | `'暂无数据'` | 没有数据时的提示文字 |
| coverHeight | `number` | `88` | 有封面图但数据里没有封面高度时使用的默认高度（px） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| item-click | `key: string, index: number` | 点击某一项时触发，参数是该项的 key 和下标 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| empty | 自定义没有数据时的内容，默认用 [`ms-empty`](./empty) 显示 `emptyText` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getColumnHeights(): number[]` | 返回各列的总高度（px） |
