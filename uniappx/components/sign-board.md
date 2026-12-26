---
title: Sign Board 签名
demo: pages/demo/form/sign-board
---

# Sign Board 签名

`ms-sign-board` 是手写签名板，用手指在画布上书写，Web 端也可以用鼠标。

签名图片通过 `getImage()` 方法取得。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 笔型、粗细与导出 -->
  <ms-sign-board
    ref="boardRef"
    :pen-type="currentPen"
    :stroke-width="strokeWidth"
    :stroke-color="strokeColor"
    placeholder="请在此区域手写签名"
    @end="onStrokeEnd"
  />
  <!-- 撤销与重做（保留原笔锋） -->
  <ms-sign-board
    ref="histBoardRef"
    :pen-type="histPen"
    :stroke-width="histStrokeWidth"
    placeholder="切换笔型多画几笔，体验撤销与重做"
    @history-change="onHistoryChange"
  />
  <!-- 禁用态 -->
  <ms-sign-board disabled placeholder="当前已禁用书写" :stroke-width="8" />
  <!-- 默认签名板 -->
  <ms-sign-board />
</template>

<script setup lang="ts">
type DemoPen = 'default' | 'pen' | 'pencil'

const histPenIndex = ref(2)

const penIndex = ref(0)

const penValues: DemoPen[] = ['default', 'pen', 'pencil'] as DemoPen[]

const currentPen = computed((): DemoPen => penValues[penIndex.value])

const histPen = computed((): DemoPen => penValues[histPenIndex.value])

const histStrokeWidth = ref(10)

const strokeColor = ref('#000000')

const strokeWidth = ref(8)

function onStrokeEnd() : void {
  console.log('onStrokeEnd')
}

function onHistoryChange(e: Record<string, any>) : void {
  console.log('onHistoryChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| penType | `string` | `'default'` | 笔迹样式：default / pen / pencil |
| strokeWidth | `number` | `8` | 笔迹的基准宽度（px） |
| disabled | `boolean` | `false` | 是否禁用 |
| placeholder | `string` | `''` | 未落笔时画布中间的提示文字；第一笔落下后收起，`clear()` 后恢复 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| start | — | 开始书写一笔时触发 |
| end | — | 一笔写完时触发 |
| clear | — | 清空画布时触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `clear()` | 清空画布 |
| `getLineCount(): number` | 返回已写的笔画数 |
| `isEmpty(): boolean` | 画布是否为空 |
| `getImage(): Record<string, any>` | 返回签名图片，含 `src`（PNG 的 data URL）、`width` 和 `height` |
