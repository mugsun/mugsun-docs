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
