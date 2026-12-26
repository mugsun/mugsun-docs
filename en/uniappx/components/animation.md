---
title: Animation
demo: pages/demo/feedback/animation
---

# Animation

`ms-animation` is an imperative animation container that plays a preset animation once by name. For enter and leave transitions, use `ms-transition` (controlled by `visible`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 选效播放 -->
  <ms-animation :name="animName" v-model:playing="playing" :duration="400">
    <view>
      <text>{{ animName }}</text>
    </view>
  </ms-animation>
  <!-- 自动播放与延迟 -->
  <ms-animation name="fade-in" auto-play :duration="450">
    <view>
      <text>挂载自动淡入</text>
    </view>
  </ms-animation>
  <ms-animation name="left-in" auto-play :duration="450" :delay="120">
    <view>
      <text>延迟 120ms 左滑进场</text>
    </view>
  </ms-animation>
</template>

<script setup lang="ts">
type AnimName =

const animName = ref('fade-in' as AnimName)

const playing = ref(false)
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| name | `'fade-in' \| 'fade-out' \| 'zoom-in' \| 'zoom-out' \| 'left-in' \| 'left-out' \| 'right-in' \| 'right-out' \| 'up-in' \| 'up-out' \| 'down-in' \| 'down-out'` | `'fade-in'` | Animation preset name |
| duration | `number` | `300` | Duration (ms) |
| delay | `number` | `0` | Delay (ms) |
| autoPlay | `boolean` | `false` | Whether to autoplay |
| playing | `boolean` | `false` | Whether playing (supports v-model:playing) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| before-play | — | Fires right before each playback starts |
| complete | — | Fires when the animation finishes |
| update:playing | `value: boolean` | Fires with `false` when playback ends; used by `v-model:playing` |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to animate |
