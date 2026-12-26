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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | 列表数据 |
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
