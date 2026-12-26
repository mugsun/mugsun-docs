---
title: Sign Board
demo: pages/demo/form/sign-board
---

# Sign Board

`ms-sign-board` is a handwriting signature pad. Write on the canvas with a finger, or with the mouse on Web.

Call `getImage()` to get the signature as an image.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| penType | `string` | `'default'` | Stroke style: default / pen / pencil |
| strokeWidth | `number` | `8` | Base stroke width (px) |
| disabled | `boolean` | `false` | Whether disabled |
| placeholder | `string` | `''` | Centered hint text before the first stroke; hides once drawing starts and returns after `clear()` |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| start | — | Fires when a stroke starts |
| end | — | Fires when a stroke ends |
| clear | — | Fires when the canvas is cleared |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `clear()` | Clears the canvas |
| `getLineCount(): number` | Returns the number of strokes |
| `isEmpty(): boolean` | Whether the canvas is empty |
| `getImage(): Record<string, any>` | Returns the signature image with `src` (a PNG data URL), `width` and `height` |
