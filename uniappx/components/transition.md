---
title: Transition 过渡
demo: pages/demo/basic/transition
---

# Transition 过渡

`ms-transition` 是进场和离场的过渡容器，`visible` 变化时为插槽里的内容播放过渡动画。

效果用 `name` 选择，有淡入淡出、缩放和四个方向的滑动。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示 |
| name | `'fade' \| 'zoom' \| 'slide-left' \| 'slide-right' \| 'slide-up' \| 'slide-down'` | `'fade'` | 过渡效果：fade / zoom / slide-left / slide-right / slide-up / slide-down |
| duration | `number` | `300` | 过渡时长（ms） |
| appear | `boolean` | `false` | 首次渲染时是否播放进场过渡 |
| destroyOnHide | `boolean` | `false` | 隐藏后是否移除插槽里的内容 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| before-enter | — | 进场过渡开始前触发 |
| after-enter | — | 进场过渡结束后触发 |
| before-leave | — | 离场过渡开始前触发 |
| after-leave | — | 离场过渡结束后触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 要做过渡的内容 |
