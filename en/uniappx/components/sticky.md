---
title: Sticky
demo: pages/demo/nav/sticky
---

# Sticky

`ms-sticky` pins its content once it scrolls to the top. It does not rely on CSS `position: sticky`, which uni-app x supports only on Web.

Use it inside a `scroll-view` and pass `detail.scrollTop` from the scroll event to `scrollTop`; the component decides from that value whether to stick.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 整页自动吸顶与浮层质感 -->
  <ms-sticky auto elevated :offset-top="0" :scroll-top="pageScrollTop" @change="onAutoStuck">
    <view :class="autoStuck ? 'demo-sticky-auto-bar demo-sticky-auto-bar--stuck' : 'demo-sticky-auto-bar'">
      <text>整页自动吸顶 · {{ autoStuck ? '已吸顶浮起' : '随页滚动' }}</text>
      <view>
        <text>{{ autoStuck ? '固定中' : '自动监听' }}</text>
      </view>
    </view>
  </ms-sticky>
  <!-- 容器内吸顶 -->
  <ms-sticky>
    <view>
      <text>默认流内吸顶条</text>
    </view>
  </ms-sticky>
  <ms-sticky :scroll-top="baseScrollTop" :anchor-top="88" :height="44" @change="onBaseStuck">
    <view>
      <text>吸顶栏 · {{ baseStuck ? '已吸顶' : '流内' }}</text>
    </view>
  </ms-sticky>
  <!-- 偏移与双条叠放 -->
  <ms-sticky :scroll-top="stackScrollTop" :anchor-top="88" :height="44" :z-index="20" @change="onStackTopStuck">
    <view>
      <text>上层吸顶条</text>
    </view>
  </ms-sticky>
  <ms-sticky
    :scroll-top="stackScrollTop"
    :anchor-top="176"
    :offset-top="44"
    :height="44"
    :z-index="19"
    @change="onStackBottomStuck"
  >
    <view>
      <text>下层吸顶条（距顶 44px）</text>
    </view>
  </ms-sticky>
  <!-- 禁用状态 -->
  <ms-sticky :scroll-top="disabledScrollTop" :anchor-top="88" :height="44" disabled>
    <view>
      <text>禁用吸顶条</text>
    </view>
  </ms-sticky>
</template>

<script setup lang="ts">
const autoStuck = ref(false)

const baseScrollTop = ref(0)

const disabledScrollTop = ref(0)

const pageScrollTop = ref(0)

const stackScrollTop = ref(0)

function onAutoStuck(next: boolean) : void {
  console.log('onAutoStuck')
}

function onBaseStuck(next: boolean) : void {
  console.log('onBaseStuck')
}

function onStackTopStuck(next: boolean) : void {
  console.log('onStackTopStuck')
}

function onStackBottomStuck(next: boolean) : void {
  console.log('onStackBottomStuck')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| scrollTop | `number` | `0` | Scroll offset of the surrounding `scroll-view`, taken from `detail.scrollTop` of its `@scroll` event |
| offsetTop | `number` | `0` | Distance from the container top once stuck (px); when stacking several, use the height of the previous one |
| height | `number` | `0` | Content height (px); when above 0 it is not measured |
| zIndex | `number` | `10` | z-index while stuck |
| disabled | `boolean` | `false` | Whether to disable sticking |
| anchorTop | `number` | `0` | Initial position of the content inside the scroll area (px); when above 0 it is not measured |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `stuck: boolean` | Fires when the stuck state changes; `stuck` tells whether it is stuck |
| scroll | `payload: Record<string, any>` | Fires when `scrollTop` changes; `payload` has `scrollTop` and `stuck` |

## Slots

| Slot | Description |
| --- | --- |
| default | Content to pin; the scoped value `stuck` tells whether it is stuck |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `isStuck(): boolean` | Whether it is stuck |
| `getOffsetTop(): number` | Returns the value of `offsetTop` |
