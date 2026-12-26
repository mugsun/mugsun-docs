---
title: Col
demo: pages/demo/nav/col
---

# Col

`ms-col` is a grid column used inside [`ms-row`](./row). A row has 24 units: `span` is the column width and `offset` is the number of units left empty on the left.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 占比与偏移 -->
  <ms-col>
    <view>
      <text>默认整行（24 栏）</text>
    </view>
  </ms-col>
  <ms-col :span="8">
    <view>
      <text>8 栏</text>
    </view>
  </ms-col>
  <ms-col :span="16">
    <view>
      <text>16 栏</text>
    </view>
  </ms-col>
  <!-- 间距、嵌套与点击 -->
  <ms-col :span="8">
    <view>
      <text>间距 16</text>
    </view>
  </ms-col>
  <ms-col :span="8">
    <view>
      <text>间距 16</text>
    </view>
  </ms-col>
  <ms-col :span="8">
    <view>
      <text>间距 16</text>
    </view>
  </ms-col>
  <!-- 弹性、排序与响应式断点 -->
  <ms-col flex="0 0 84px">
    <view>
      <text>定宽 84px</text>
    </view>
  </ms-col>
  <ms-col :flex="1">
    <view>
      <text>自适应剩余宽度</text>
    </view>
  </ms-col>
  <ms-col :span="12" :push="12">
    <view>
      <text>第 1 列（后推 12）</text>
    </view>
  </ms-col>
</template>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| span | `number` | `24` | Column width in units out of 24 |
| offset | `number` | `0` | Units left empty on the left |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the column is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Column content |
