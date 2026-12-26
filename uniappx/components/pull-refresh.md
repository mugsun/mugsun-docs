---
title: Pull Refresh 下拉刷新
demo: pages/demo/feedback/pull-refresh
---

# Pull Refresh 下拉刷新

`ms-pull-refresh` 是下拉刷新容器，支持用 `height` 设固定高度，或用 `fill` 铺满父容器剩余高度。刷新区不画底色，透出页面背景。

用 `v-model` 绑定是否正在刷新：下拉后变为 `true` 并触发 `refresh`，数据加载完把它设回 `false` 就会收起。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础下拉 -->
  <ms-pull-refresh
    v-model="baseRefreshing"
    :height="352"
    @refresh="onBaseRefresh"
    @restore="onBaseRestore"
  >
    <view v-for="(row, idx) in baseRows" :key="row" :class="rowClass(idx, baseRows.length)">
      <text>{{ row }}</text>
    </view>
  </ms-pull-refresh>
  <!-- 自定义文案与插槽 -->
  <ms-pull-refresh
    v-model="textRefreshing"
    :height="132"
    :texts="customTexts"
    :success-duration="800"
    @refresh="onTextRefresh"
  >
    <view>
      <text>自定义各态提示文案，完成态停留 0.8s</text>
    </view>
    <view>
      <text>下拉体验自定义提示切换</text>
    </view>
    <view>
      <text>完成态展示绿勾与自定义成功文案</text>
    </view>
  </ms-pull-refresh>
  <ms-pull-refresh v-model="customRefreshing" :height="132" :threshold="80" @refresh="onCustomRefresh">
    <template #refresher>
      <text>自定义下拉刷新指示器</text>
    </template>
    <view v-for="(row, idx) in customRows" :key="row" :class="rowClass(idx, customRows.length)">
      <text>{{ row }}</text>
    </view>
  </ms-pull-refresh>
  <!-- 程序滚动控制 -->
  <ms-pull-refresh
    ref="scrollPull"
    v-model="scrollRefreshing"
    :height="180"
    @refresh="onScrollRefresh"
    @scroll="onCtrlScroll"
  >
    <view v-for="(row, idx) in scrollRows" :key="row" :class="rowClass(idx, scrollRows.length)">
      <text>{{ row }}</text>
    </view>
  </ms-pull-refresh>
</template>

<script setup lang="ts">
const baseRefreshing = ref<boolean>(false)

const baseRows = [
  '列表项 1',
  '列表项 2',
  '列表项 3',
  '列表项 4',
  '列表项 5',
  '列表项 6',
  '列表项 7',
  '列表项 8',
]

const customRefreshing = ref<boolean>(false)

const customRows = ['自定义插槽 A（阈值 80px）', '自定义插槽 B', '自定义插槽 C']

const customTexts = [
  { status: 'idle', text: '继续下拉' } as Record<string, any>,
  { status: 'pulling', text: '再拉一点' } as Record<string, any>,
  { status: 'loosing', text: '松手即可' } as Record<string, any>,
  { status: 'refreshing', text: '正在更新…' } as Record<string, any>,
  { status: 'done', text: '更新完成' } as Record<string, any>,
] as Record<string, any>[]

function rowClass(index: number, total: number): string {
  return index == total - 1 ? 'demo-pr-row demo-pr-row--last' : 'demo-pr-row'
}

const scrollRefreshing = ref<boolean>(false)

const scrollRows = [
  '滚动定位项 01',
  '滚动定位项 02',
  '滚动定位项 03',
  '滚动定位项 04',
  '滚动定位项 05',
  '滚动定位项 06',
  '滚动定位项 07',
  '滚动定位项 08',
  '滚动定位项 09',
  '滚动定位项 10',
  '滚动定位项 11',
  '滚动定位项 12',
]

const textRefreshing = ref<boolean>(false)

function onBaseRefresh() : void {
  console.log('onBaseRefresh')
}

function onBaseRestore() : void {
  console.log('onBaseRestore')
}

function onTextRefresh() : void {
  console.log('onTextRefresh')
}

function onCustomRefresh() : void {
  console.log('onCustomRefresh')
}

function onScrollRefresh() : void {
  console.log('onScrollRefresh')
}

function onCtrlScroll(top: number) : void {
  console.log('onCtrlScroll')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | 是否正在刷新；数据加载完设回 `false` 收起 |
| disabled | `boolean` | `false` | 是否禁用下拉刷新 |
| threshold | `number` | `60` | 触发刷新需要下拉的距离（px），也是提示区的高度 |
| height | `number` | `360` | 容器高度（px），`fill` 为 `true` 时不生效 |
| fill | `boolean` | `false` | 用 `flex: 1` 铺满父容器剩余高度，适合整页列表（父容器需为定高竖向弹性容器） |
| texts | `Record<string, any>[]` | `[]` | 自定义各状态的提示文字，每项含 `status` 和 `text`；`status` 可取 pulling / loosing / refreshing / done |
| successDuration | `number` | `500` | 刷新完成的提示停留的时长（ms） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `value: boolean` | 刷新状态变化时触发，用于 `v-model` |
| refresh | — | 下拉到触发距离后松手时触发，调用 `start()` 时也会触发；在这里加载数据 |
| pulling | `dy: number` | 下拉过程中触发，`dy` 是下拉距离（px） |
| restore | — | 提示区收起后触发 |
| scroll | `scrollTop: number` | 内容滚动时触发，可用于驱动导航栏底色和标题变化 |
| scrolltolower | — | 滚动到底部时触发，可用于加载下一页 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 列表内容 |
| refresher | 自定义下拉提示区，作用域参数为 `status`（当前状态）和 `dy`（下拉距离） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `start()` | 开始刷新，效果同用户下拉 |
| `stop()` | 结束刷新并收起提示区 |
| `getStatus(): string` | 返回当前状态：idle / pulling / loosing / refreshing / done |
