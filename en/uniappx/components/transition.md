---
title: Transition
demo: pages/demo/basic/transition
---

# Transition

`ms-transition` is an enter and leave transition container. When `visible` changes it animates the content in its slot.

Pick the effect with `name`: fade, zoom, or a slide from one of four directions.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 预设效果 -->
  <ms-transition :visible="fadeVisible" :name="activeName" :duration="300">
    <view>
      <text>当前效果：{{ activeName }}</text>
    </view>
  </ms-transition>
  <!-- 首次进场与隐藏销毁 -->
  <ms-transition :visible="true" appear name="zoom">
    <view>
      <text>appear · 页面加载即缩放进场</text>
    </view>
  </ms-transition>
  <ms-transition
    :visible="destroyVisible"
    destroy-on-hide
    name="slide-up"
    @after-leave="onDestroyed"
  >
    <view>
      <text>destroy-on-hide · 隐藏后不保留节点</text>
    </view>
  </ms-transition>
</template>

<script setup lang="ts">
type TransitionName = 'fade' | 'zoom' | 'slide-left' | 'slide-right' | 'slide-up' | 'slide-down'

const activeName = ref('fade' as TransitionName)

const destroyVisible = ref(true)

const fadeVisible = ref(true)

function onDestroyed() : void {
  console.log('onDestroyed')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| name | `'fade' \| 'zoom' \| 'slide-left' \| 'slide-right' \| 'slide-up' \| 'slide-down'` | `'fade'` | Effect: fade / zoom / slide-left / slide-right / slide-up / slide-down |
| duration | `number` | `300` | Transition duration (ms) |
| appear | `boolean` | `false` | Whether to play the enter transition on first render |
| destroyOnHide | `boolean` | `false` | Whether to remove the slot content after it is hidden |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| before-enter | — | Fires before the enter transition starts |
| after-enter | — | Fires after the enter transition ends |
| before-leave | — | Fires before the leave transition starts |
| after-leave | — | Fires after the leave transition ends |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to animate |
