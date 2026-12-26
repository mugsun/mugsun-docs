---
title: Watermark 水印
demo: pages/demo/display/watermark
---

# Watermark 水印

`ms-watermark` 在一块区域上铺满文字水印。把内容放进默认插槽，水印会盖在内容上方，不影响点击。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础水印 -->
  <ms-watermark content="仅内部使用" density="md">
    <view>
      <text>业务卡片</text>
      <text>水印以指针穿透方式覆盖内容区，不影响正常点击与滚动。</text>
    </view>
  </ms-watermark>
  <!-- 密度与错位排布 -->
  <ms-watermark content="Mugsun" density="sm">
    <view>
      <text>紧凑密度（density="sm"）</text>
    </view>
  </ms-watermark>
  <ms-watermark content="错位" density="md" layout="stagger">
    <view>
      <text>奇数行错位排布（layout="stagger"）</text>
    </view>
  </ms-watermark>
  <ms-watermark content="稀疏" density="lg">
    <view>
      <text>稀疏密度（density="lg"）</text>
    </view>
  </ms-watermark>
</template>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `'Mugsun'` | 水印文字 |
| density | `string` | `'md'` | 疏密程度：sm 较密 / md / lg 较疏 |
| layout | `string` | `'rectangular'` | 排列方式：rectangular 对齐排列 / stagger 隔行错开 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 要加水印的内容 |
