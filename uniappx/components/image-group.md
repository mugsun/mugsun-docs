---
title: Image Group 图集
demo: pages/demo/display/image-group
---

# Image Group 图集

`ms-image-group` 是评论或详情页使用的图片网格，支持多图排版、可选标签、超出数量时显示遮罩，以及点击预览。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 三列与两列布局 -->
  <ms-image-group :list="listBasic" @click="onClick" />
  <ms-image-group :list="listTwo" :columns="2" />
  <!-- 标签与数量折叠 -->
  <ms-image-group :list="listLabeled" label-mode="inset" />
  <ms-image-group :list="listLabeled" label-mode="outer" />
  <ms-image-group :list="listMany" :max-count="3" />
  <!-- 禁用状态 -->
  <ms-image-group :list="listLabeled" disabled />
</template>

<script setup lang="ts">
const IMG1 = '/static/logo.png'

const IMG2 = '/static/demo-cover.png'

const IMG3 = '/static/demo-crop.png'

function row(url: string, label: string = ''): Record<string, any> {
  const o: Record<string, any> = {}
  o['url'] = url
  if (label.length > 0) {
    o['label'] = label
  }
  return o
}

const listBasic = [row(IMG1), row(IMG2), row(IMG3)] as Record<string, any>[]

const listLabeled = [row(IMG1, '封面 A'), row(IMG2, '封面 B'), row(IMG3, '封面 C')] as Record<string, any>[]

const listMany = [row(IMG1), row(IMG2), row(IMG3), row(IMG1), row(IMG2), row(IMG3)] as Record<string, any>[]

const listTwo = [row(IMG2), row(IMG3)] as Record<string, any>[]

function onClick(payload: Record<string, any>) : void {
  console.log('onClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `UTSJSONObject[]` | `[]` | 图片列表，每项含 `url`，可选 `label`（标签）和 `temp`（优先显示的缩略图） |
| columns | `number` | `3` | 每行列数 |
| mode | `string` | `'aspectFill'` | 图片缩放和裁剪模式 |
| labelMode | `string` | `'inset'` | 标签位置：`inset` 在图片内，`outer` 在图片外 |
| maxCount | `number` | `-1` | 最多显示的图片数，`-1` 不限；超量角标显示 `+N`，预览含全量图集 |
| preview | `boolean` | `true` | 点击图片是否打开预览 |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `payload: UTSJSONObject` | 点击图片时触发，`payload` 含 `index` 和 `item`（该项的原始数据）；禁用时不触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义超出数量时遮罩上的内容 |
