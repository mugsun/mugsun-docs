---
title: View To Full
demo: pages/demo/media/view-tofull
---

# View To Full

`ms-view-tofull` expands an area to full screen when tapped and returns it to its original position when closed.

Bind the state with `v-model:opened`, for example to show more content while it is full screen.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| duration | `number` | `300` | Duration of the expand and collapse animation (ms) |
| showClose | `boolean` | `true` | Whether to show the close button in full screen |
| opened | `boolean` | `false` | Whether it is expanded to full screen. Works with `v-model:opened` |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| open | — | Fires when it starts to expand |
| opened | — | Fires after the expand animation ends |
| close | — | Fires when it starts to collapse |
| closed | — | Fires after the collapse animation ends |
| update:opened | `value: boolean` | Fires when it expands or collapses; used by `v-model:opened` |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to expand |
