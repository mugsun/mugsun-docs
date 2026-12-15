---
title: Text Cloud
demo: pages/demo/display/text-cloud
---

# Text Cloud

`ms-text-cloud` is a word cloud drawn on a canvas. Font size follows weight, heavier words sit closer to the center, and words never overlap.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础词云与重绘 -->
  <ms-text-cloud :list="baseList" @complete="onComplete" />
  <!-- 多色与字号跨度 -->
  <ms-text-cloud :list="colorList" :height="190" :min-font-size="14" :max-font-size="36" :gap="4" />
  <!-- 空状态 -->
  <ms-text-cloud :list="[]" :height="90" />
</template>

<script setup lang="ts">
function build(seed: number, palette: string[]): Record<string, any>[] {
  const rows: Record<string, any>[] = []
  for (let i = 0; i < words.length; i++) {
    const row: Record<string, any> = {}
    row['text'] = words[i]
    row['weight'] = ((i * 7 + seed) % 20) + 1
    row['color'] = palette[(i + seed) % palette.length]
    rows.push(row)
  }
  return rows
}

const words = [
  '组件库', '跨端适配', '布局', '主题', '深色', '表单', '列表', '手势',
  '动效', '裁剪', '词云', '图表', '导航', '弹窗', '骨架屏', '虚拟列表',
  '瀑布流', '树形', '选择器', '轮播', '进度', '标签', '徽标', '头像',
]

const baseList = ref(build(3, ['#1d4ed8', '#64748b', '#94a3b8'] as string[]))

const colorList = ref(build(8, ['#dc2626', '#0d9488', '#f59e0b', '#0369a1'] as string[]))

function onComplete(payload: Record<string, any>) : void {
  console.log('onComplete')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `UTSJSONObject[]` | `[]` | Words; each item has `text` and `weight`, plus an optional `color` |
| height | `number` | `180` | Height (px) |
| minFontSize | `number` | `12` | Minimum font size (px) |
| maxFontSize | `number` | `30` | Maximum font size (px) |
| gap | `number` | `2` | Gap between words (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| complete | `payload: UTSJSONObject` | Fires after drawing; `payload` has `placed` (words that fit) and `total` (all words) |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Redraws the cloud |
