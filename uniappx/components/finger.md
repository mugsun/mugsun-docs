---
title: Finger 手势
demo: pages/demo/media/finger
---

# Finger 手势

`ms-finger` 是手势识别容器，识别其中内容上的手势，包括单击、双击和长按，以及滑动、捏合和旋转。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- {{ isEn ? 'Tap & Swipe' : '点按与滑动' }} -->
  <ms-finger @tap="onTap" @doubletap="onDouble" @longpress="onLong">
    <view>
      <text>{{ isEn ? 'Tap, double tap, or hold' : '点按 / 双击 / 长按' }}</text>
      <text>{{ basicDisplay }}</text>
    </view>
  </ms-finger>
  <ms-finger @swipe="onSwipe">
    <view>
      <text>{{ isEn ? 'Swipe any direction' : '上下左右滑动' }}</text>
      <text>{{ swipeDisplay }}</text>
    </view>
  </ms-finger>
  <!-- {{ isEn ? 'Multi-touch & Disabled' : '双指与禁用' }} -->
  <ms-finger @pinch="onPinch" @rotate="onRotate">
    <view>
      <text>{{ isEn ? 'Pinch or rotate with two fingers' : '双指捏合 / 旋转' }}</text>
      <text>{{ pinchLog }}</text>
    </view>
  </ms-finger>
  <ms-finger disabled @tap="onDisabledTap">
    <view>
      <text>{{ isEn ? 'Disabled · Gestures blocked' : '已禁用 · 不响应手势' }}</text>
    </view>
  </ms-finger>
</template>

<script setup lang="ts">
function onTap(_e: Record<string, any>) : void {
  console.log('onTap')
}

function onDouble(_e: Record<string, any>) : void {
  console.log('onDouble')
}

function onLong(_e: Record<string, any>) : void {
  console.log('onLong')
}

function onSwipe(e: Record<string, any>) : void {
  console.log('onSwipe')
}

function onPinch(e: Record<string, any>) : void {
  console.log('onPinch')
}

function onRotate(e: Record<string, any>) : void {
  console.log('onRotate')
}

function onDisabledTap(_e: Record<string, any>) : void {
  console.log('onDisabledTap')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| swipeThreshold | `number` | `40` | 滑动手势触发阈值（px） |
| doubleTapInterval | `number` | `280` | 双击判定间隔（ms） |
| longPressDelay | `number` | `500` | 长按触发延迟（ms） |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| start | `point: Record<string, any>` | 手指按下时触发，`point` 含触点坐标 `x` 和 `y` |
| move | `payload: Record<string, any>` | 单指移动时触发，`payload` 含坐标 `x`、`y` 和相对起点的位移 `dx`、`dy` |
| end | `point: Record<string, any>` | 手指抬起时触发 |
| tap | `point: Record<string, any>` | 单击时触发 |
| click | `point: Record<string, any>` | 单击时触发，紧跟在 `tap` 之后 |
| doubletap | `point: Record<string, any>` | 在 `doubleTapInterval` 内连续点击两次时触发 |
| longpress | `point: Record<string, any>` | 按住不动超过 `longPressDelay` 时触发 |
| swipe | `payload: Record<string, any>` | 滑动距离超过 `swipeThreshold` 后抬起时触发，`payload` 含 `direction`、`dx` 和 `dy`；`direction` 为 `up`、`down`、`left` 或 `right` |
| pinch | `payload: Record<string, any>` | 双指捏合时触发，`payload.scale` 是相对起始距离的缩放比例 |
| rotate | `payload: Record<string, any>` | 双指旋转时触发，`payload.angle` 是相对起始方向转过的角度 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 需要识别手势的内容 |
