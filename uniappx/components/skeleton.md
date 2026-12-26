---
title: Skeleton 骨架
demo: pages/demo/display/skeleton
---

# Skeleton 骨架

`ms-skeleton` 是骨架屏，加载时显示占位图形，`loading` 为 `false` 时显示默认插槽里的内容。

占位图形用 `theme` 选择，可以加上闪烁效果。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 加载态无缝切换 -->
  <ms-skeleton :loading="skLoading" theme="card" :row="2" animation="flashed">
    <view>
      <ms-avatar text="M" tone="primary" />
      <view>
        <text>真实内容已就绪</text>
        <text>内容加载完成后，平滑淡入真实卡片。</text>
      </view>
    </view>
  </ms-skeleton>
  <!-- 基础形态 -->
  <ms-skeleton theme="avatar" />
  <ms-skeleton />
  <ms-skeleton theme="image" />
  <!-- 卡片、列表与微光扫光波 -->
  <ms-skeleton theme="card" :row="3" animation="gradient" />
  <ms-skeleton theme="list" :row="2" avatar-shape="round" animation="flashed" />
  <ms-skeleton theme="image" animation="flashed" />
  <!-- 自定义行列骨架 -->
  <ms-skeleton :row-col="customRowCol" animation="gradient" />
</template>

<script setup lang="ts">
const customRowCol = [
  [{ width: '36%', height: '18px' }, { width: '24%', height: '18px' }],
  [{ width: '100%', height: '14px' }],
  [{ width: '68%', height: '14px' }],
] as any[]

const skLoading = ref(true)
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| loading | `boolean` | `true` | 是否加载中 |
| delay | `number` | `0` | 延迟显示骨架屏的时间（ms），避免加载很快时闪一下 |
| theme | `'avatar' \| 'image' \| 'text' \| 'paragraph' \| 'card'` | `'text'` | 占位图形：avatar 头像 / image 图片 / text 文本 / paragraph 段落 / card 卡片 |
| animation | `'none' \| 'flashed'` | `'none'` | 动画：none 无 / flashed 闪烁 |
| row | `number` | `0` | 文本和段落的行数，`0` 时使用默认行数 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 加载完成后显示的内容 |
