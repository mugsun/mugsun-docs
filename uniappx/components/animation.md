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
