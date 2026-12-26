---
title: Sticky 吸顶
demo: pages/demo/nav/sticky
---

# Sticky 吸顶

`ms-sticky` 让内容滚动到顶部后固定住。它不依赖 CSS 的 `position: sticky`，因为 uni-app x 只在 Web 上支持它。

使用时把它放在 `scroll-view` 里，并把滚动事件里的 `detail.scrollTop` 传给 `scrollTop`，组件据此判断是否吸顶。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| scrollTop | `number` | `0` | 所在 `scroll-view` 的滚动距离，取 `@scroll` 事件的 `detail.scrollTop` |
| offsetTop | `number` | `0` | 吸顶后离容器顶部的距离（px）；多个吸顶叠放时填前一个的高度 |
| height | `number` | `0` | 内容高度（px），大于 0 时不再自动测量 |
| zIndex | `number` | `10` | 吸顶时的层级 |
| disabled | `boolean` | `false` | 是否禁用吸顶 |
| anchorTop | `number` | `0` | 内容在滚动区域里的初始位置（px），大于 0 时不再自动测量 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `stuck: boolean` | 吸顶状态变化时触发，`stuck` 表示是否已吸顶 |
| scroll | `payload: Record<string, any>` | `scrollTop` 变化时触发，`payload` 含 `scrollTop` 和 `stuck` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 需要吸顶的内容，作用域参数 `stuck` 表示是否已吸顶 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `isStuck(): boolean` | 是否已吸顶 |
| `getOffsetTop(): number` | 返回 `offsetTop` 的值 |
