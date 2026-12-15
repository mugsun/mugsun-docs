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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `UTSJSONObject[]` | `[]` | 词列表，每项含 `text` 和 `weight`，可选 `color` |
| height | `number` | `180` | 高度（px） |
| minFontSize | `number` | `12` | 最小字号（px） |
| maxFontSize | `number` | `30` | 最大字号（px） |
| gap | `number` | `2` | 词与词之间的间距（px） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| complete | `payload: UTSJSONObject` | 绘制完成后触发，`payload` 含 `placed`（成功放下的词数）和 `total`（总词数） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `redraw()` | 重新绘制 |
