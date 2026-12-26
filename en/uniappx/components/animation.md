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
  <ms-animation ref="mainAnimRef" :name="animName" v-model:playing="playing" :duration="400">
    <view>
      <text>当前效果：{{ animLabel }}</text>
      <text>{{ playing ? '正在播放' : '点击上方预设即时预览' }}</text>
    </view>
  </ms-animation>
  <!-- 默认态、延迟与缓动 -->
  <ms-animation>
    <view>
      <text>默认淡入容器</text>
    </view>
  </ms-animation>
  <ms-animation name="left-in" auto-play :duration="450" :delay="180">
    <view>
      <text>延迟 180ms 左滑进场</text>
    </view>
  </ms-animation>
  <ms-animation ref="easeAnimRef" name="left-in" v-model:playing="easePlaying" :duration="520" :ease="animEase">
    <view>
      <text>当前缓动：{{ easeLabel }}</text>
    </view>
  </ms-animation>
  <!-- 防连点播放与状态反馈 -->
  <ms-animation
    ref="ctrlAnimRef"
    name="zoom-in"
    v-model:playing="ctrlPlaying"
    :duration="450"
    ease="spring"
    @complete="onCtrlComplete"
  >
    <view>
      <text>弹性缩放卡片</text>
    </view>
  </ms-animation>
</template>

<script setup lang="ts">
type AnimEase = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'spring'

type AnimName =

const animEase = ref<AnimEase>('ease-out')

const animName = ref<AnimName>('fade-in')

const ctrlPlaying = ref<boolean>(false)

const easePlaying = ref<boolean>(false)

const playing = ref<boolean>(false)

function onCtrlComplete() : void {
  console.log('onCtrlComplete')
}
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
