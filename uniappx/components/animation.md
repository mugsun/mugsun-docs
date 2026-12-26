---
title: Animation 动画
demo: pages/demo/feedback/animation
---

# Animation 动画

`ms-animation` 是命令式动画容器，按预设名称播放一次动画。进场和离场过渡请使用 `ms-transition`（由 `visible` 控制）。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| name | `'fade-in' \| 'fade-out' \| 'zoom-in' \| 'zoom-out' \| 'left-in' \| 'left-out' \| 'right-in' \| 'right-out' \| 'up-in' \| 'up-out' \| 'down-in' \| 'down-out'` | `'fade-in'` | 动画预设名 |
| duration | `number` | `300` | 时长（ms） |
| delay | `number` | `0` | 延迟（ms） |
| autoPlay | `boolean` | `false` | 是否自动播放 |
| playing | `boolean` | `false` | 是否播放中（可 v-model:playing） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| before-play | — | 每次开始播放前触发 |
| complete | — | 动画播放结束时触发 |
| update:playing | `value: boolean` | 播放结束后触发，值为 `false`，用于 `v-model:playing` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 要播放动画的内容 |
