---
title: Finger
demo: pages/demo/media/finger
---

# Finger

`ms-finger` is a gesture container. It recognizes gestures on its content: tap, double tap and long press, as well as swipe, pinch and rotate.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 点按与滑动 -->
  <ms-finger @tap="onTap" @doubletap="onDouble" @longpress="onLong">
    <view>
      <text>点按 / 双击 / 长按</text>
      <text>{{ basicLog }}</text>
    </view>
  </ms-finger>
  <ms-finger @swipe="onSwipe">
    <view>
      <text>上下左右滑动</text>
      <text>{{ swipeLog }}</text>
    </view>
  </ms-finger>
  <!-- 双指与禁用 -->
  <ms-finger @pinch="onPinch" @rotate="onRotate">
    <view>
      <text>双指捏合 / 旋转</text>
      <text>{{ pinchLog }}</text>
    </view>
  </ms-finger>
  <ms-finger disabled @tap="onDisabledTap">
    <view>
      <text>已禁用 · 不响应手势</text>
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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| swipeThreshold | `number` | `40` | Swipe gesture threshold (px) |
| doubleTapInterval | `number` | `280` | Double-tap interval (ms) |
| longPressDelay | `number` | `500` | Long-press trigger delay (ms) |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| start | `point: UTSJSONObject` | Fires on touch start; `point` has the touch coordinates `x` and `y` |
| move | `payload: UTSJSONObject` | Fires while one finger moves; `payload` has `x`, `y` and the offsets `dx` and `dy` from the start point |
| end | `point: UTSJSONObject` | Fires on touch end |
| tap | `point: UTSJSONObject` | Fires on a single tap |
| click | `point: UTSJSONObject` | Fires on a single tap, right after `tap` |
| doubletap | `point: UTSJSONObject` | Fires when two taps land within `doubleTapInterval` |
| longpress | `point: UTSJSONObject` | Fires when the finger stays still longer than `longPressDelay` |
| swipe | `payload: UTSJSONObject` | Fires on release after moving farther than `swipeThreshold`; `payload` has `direction`, `dx` and `dy`, where `direction` is `up`, `down`, `left` or `right` |
| pinch | `payload: UTSJSONObject` | Fires during a two-finger pinch; `payload.scale` is the scale relative to the starting distance |
| rotate | `payload: UTSJSONObject` | Fires during a two-finger rotation; `payload.angle` is the angle turned from the starting direction |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to recognize gestures on |
