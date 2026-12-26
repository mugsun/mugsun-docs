---
title: Col 栅格列
demo: pages/demo/nav/col
---

# Col 栅格列

`ms-col` 是栅格列，放在 [`ms-row`](./row) 里使用。一行分为 24 格，`span` 是列宽，`offset` 是左侧空出的格数。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| span | `number` | `24` | 列宽，占 24 格中的几格 |
| offset | `number` | `0` | 左侧空出的格数 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击列时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 列内容 |
