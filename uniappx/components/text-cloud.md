---
title: Text Cloud 词云
demo: pages/demo/display/text-cloud
---

# Text Cloud 词云

`ms-text-cloud` 是词云，按权重决定字号，权重大的词靠近中心，词与词互不重叠，用 canvas 绘制。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | 词列表，每项含 `text` 和 `weight`，可选 `color` |
| height | `number` | `180` | 高度（px） |
| minFontSize | `number` | `12` | 最小字号（px） |
| maxFontSize | `number` | `30` | 最大字号（px） |
| gap | `number` | `2` | 词与词之间的间距（px） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| complete | `payload: Record<string, any>` | 绘制完成后触发，`payload` 含 `placed`（成功放下的词数）和 `total`（总词数） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `redraw()` | 重新绘制 |
