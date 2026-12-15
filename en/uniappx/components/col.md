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
  <ms-col :span="8">
    <view>
      <text>span 8</text>
    </view>
  </ms-col>
  <ms-col :span="16">
    <view>
      <text>span 16</text>
    </view>
  </ms-col>
  <ms-col :span="8" :offset="4">
    <view>
      <text>offset 4</text>
    </view>
  </ms-col>
  <!-- 间距与嵌套 -->
  <ms-col :span="8">
    <view>
      <text>gutter 16</text>
    </view>
  </ms-col>
  <ms-col :span="8">
    <view>
      <text>gutter 16</text>
    </view>
  </ms-col>
  <ms-col :span="8">
    <view>
      <text>gutter 16</text>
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
