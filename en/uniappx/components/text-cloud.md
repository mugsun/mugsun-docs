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
  <!-- 基础词云与点击词条 -->
  <ms-text-cloud ref="baseCloudRef" :list="baseList" @complete="onComplete" @word-click="onWordClick" />
  <!-- 多色与字号跨度 -->
  <ms-text-cloud :list="colorList" :height="190" :min-font-size="14" :max-font-size="36" :gap="4" @word-click="onWordClick" />
  <!-- 语义调色板 -->
  <ms-text-cloud :list="plainWords" :palette="paletteName" :height="180" />
  <!-- 横竖混排与高密词表 -->
  <ms-text-cloud
    :list="denseList"
    :height="180"
    :min-font-size="11"
    :max-font-size="28"
    :gap="2"
    palette="multi"
    :rotate="rotateMode"
    @complete="onDenseComplete"
  />
</template>

<script setup lang="ts">
type DemoPalette = 'multi' | 'brand' | 'cool' | 'warm'

type DemoRotate = 'none' | 'cross'

function build(seed: number, palette: string[]): Record<string, any>[] {
  const rows: Record<string, any>[] = [] as Record<string, any>[]
  for (let i = 0; i < words.length; i++) {
    const row: Record<string, any> = {}
    row['text'] = words[i]
    row['weight'] = ((i * 7 + seed) % 20) + 1
    if (palette.length > 0) {
      row['color'] = palette[(i + seed) % palette.length]
    }
    rows.push(row)
  }
  return rows
}

function buildDense(): Record<string, any>[] {
  const rows: Record<string, any>[] = [] as Record<string, any>[]
  for (let i = 0; i < denseWords.length; i++) {
    const row: Record<string, any> = {}
    row['text'] = denseWords[i]
    row['weight'] = 40 - i
    rows.push(row)
  }
  return rows
}

const denseWords = [
  '设计系统', '交互', '令牌', '圆角', '暗黑', '性能', '渲染', '画布',
  '动画', '手势', '按钮', '表单', '校验', '列表', '分页', '弹窗',
  '抽屉', '气泡', '折叠', '步骤', '日历', '搜索', '滑块', '开关',
  '签名', '裁剪', '轮播', '词云', '图表', '树形', '标签', '徽标',
  '头像', '提示', '加载', '骨架', '吸顶', '刷新', '索引', '评分',
]

const words = [
  '组件库', '跨端适配', '布局', '主题', '深色', '表单', '列表', '手势',
  '动效', '裁剪', '词云', '图表', '导航', '弹窗', '骨架屏', '虚拟列表',
  '瀑布流', '树形', '选择器', '轮播', '进度', '标签', '徽标', '头像',
]

const baseList = ref(build(3, [] as string[]))

const colorList = ref(build(8, ['#ef4444', '#14b8a6', '#f59e0b', '#38bdf8'] as string[]))

const denseList = ref(buildDense())

const paletteName = ref<DemoPalette>('multi')

const plainWords = ref(build(5, [] as string[]))

const rotateMode = ref<DemoRotate>('cross')

function onComplete(payload: Record<string, any>) : void {
  console.log('onComplete')
}

function onWordClick(payload: Record<string, any>) : void {
  console.log('onWordClick')
}

function onDenseComplete(payload: Record<string, any>) : void {
  console.log('onDenseComplete')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | Words; each item has `text` and `weight`, plus an optional `color` |
| height | `number` | `180` | Height (px) |
| minFontSize | `number` | `12` | Minimum font size (px) |
| maxFontSize | `number` | `30` | Maximum font size (px) |
| gap | `number` | `2` | Gap between words (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| complete | `payload: Record<string, any>` | Fires after drawing; `payload` has `placed` (words that fit) and `total` (all words) |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Redraws the cloud |
