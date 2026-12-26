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
  <ms-view-tofull>
    <template #default="{ opened }">
      <view :class="opened ? 'demo-full-card--open' : ''">
        <view>
          <text>点击全屏</text>
        </view>
        <text>点击展开全屏</text>
        <text>轻点直接展开全屏预览</text>
      </view>
    </template>
  </ms-view-tofull>
  <ms-view-tofull v-model:opened="openedA" @opened="onOpened" @closed="onClosed">
    <view :class="openedA ? 'demo-full-card--open' : ''">
      <view>
        <text>图文画廊</text>
      </view>
      <text>展开查看图文详情</text>
      <text>右上角可关闭并回落原位</text>
      <view v-if="openedA">
        <view>
          <text>全屏预览概览</text>
          <text>展开后自动占据整屏可视区，适配图文卡片、视频播放器、数据看板与高清画廊预览。</text>
        </view>
        <view>
          <view>
            <text>280ms</text>
            <text>平滑过渡</text>
          </view>
          <view>
            <text>Esc / 返回</text>
            <text>一键退出</text>
          </view>
        </view>
        <view>
          <text>体验要点</text>
          <text>保留原位占位避免页面抖动，支持系统返回键与减弱动态效果模式自动降级。</text>
        </view>
      </view>
    </view>
  </ms-view-tofull>
</template>

<script setup lang="ts">
const openedA = ref(false)

function onOpened() : void {
  console.log('onOpened')
}

function onClosed() : void {
  console.log('onClosed')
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
