---
title: View To Full 全屏
demo: pages/demo/media/view-tofull
---

# View To Full 全屏

`ms-view-tofull` 在点击后把一块区域展开到全屏，关闭后回到原来的位置。

展开状态用 `v-model:opened` 绑定，可以据此在全屏时显示更多内容。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 点开展开 -->
  <ms-view-tofull v-model:opened="openedA" @opened="onOpened" @closed="onClosed">
    <view :class="openedA ? 'demo-full-card--open' : ''">
      <text>点击进入全屏</text>
      <text>右上角可关闭并回落原位</text>
      <view v-if="openedA">
        <text>展开后可见详情内容，适合视频、画廊或卡片预览。</text>
      </view>
    </view>
  </ms-view-tofull>
  <!-- 多卡片与自定义时长 -->
  <ms-view-tofull v-model:opened="openedB" :duration="180">
    <view :class="openedB ? 'demo-full-card--open' : ''">
      <text>快展开</text>
      <text>180ms</text>
    </view>
  </ms-view-tofull>
  <ms-view-tofull v-model:opened="openedC" :show-close="false" :duration="450">
    <view :class="openedC ? 'demo-full-card--open' : ''" @click.stop="toggleNoClose">
      <text>慢展开</text>
      <text>{{ openedC ? '再点此区域关闭' : '450ms · 无关闭钮' }}</text>
    </view>
  </ms-view-tofull>
</template>

<script setup lang="ts">
const openedA = ref(false)

const openedB = ref(false)

const openedC = ref(false)

function onOpened() : void {
  console.log('onOpened')
}

function onClosed() : void {
  console.log('onClosed')
}

function toggleNoClose() : void {
  console.log('toggleNoClose')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| duration | `number` | `300` | 展开和收起动画的时长（ms） |
| showClose | `boolean` | `true` | 全屏时是否显示关闭按钮 |
| opened | `boolean` | `false` | 是否全屏展开，可用 `v-model:opened` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| open | — | 开始展开时触发 |
| opened | — | 展开动画结束后触发 |
| close | — | 开始收起时触发 |
| closed | — | 收起动画结束后触发 |
| update:opened | `value: boolean` | 展开或收起时触发，用于 `v-model:opened` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 要展开的内容 |
