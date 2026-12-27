---
title: Safe Area
demo: pages/demo/basic/safe-area
---

# Safe Area

Safe-area spacer adapting to status bar, Dynamic Island, and bottom home indicator.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认底部占位与保底高度 -->
  <ms-safe-area />
  <ms-safe-area :min-height="16" />
  <!-- 插槽包裹模式与横屏左右安全区 -->
  <ms-safe-area position="bottom" :min-height="16">
    <view>
      <text>合计 ¥299.00</text>
      <ms-button size="sm" theme="primary" @click="onWrapAction">立即结算</ms-button>
    </view>
  </ms-safe-area>
  <ms-safe-area :position="horizMode" :min-height="20">
    <view>
      <text>{{ horizMode == 'left' ? '横屏左侧刘海已自动避让 20px' : '横屏右侧灵动岛已自动避让 20px' }}</text>
    </view>
  </ms-safe-area>
  <!-- 顶部状态栏与导航栏总高 -->
  <ms-safe-area :position="posMode" :extra="extraPx" />
</template>

<script setup lang="ts">
type HorizPos = 'left' | 'right'

type TopPos = 'top' | 'header'

const extraPx = ref(12)

const horizMode = ref('left' as HorizPos)

const posMode = ref('top' as TopPos)

function onWrapAction(): void {
  console.log('onWrapAction')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Renders a single `aria-hidden="true"` spacer when empty, or switches to a padding wrapper on the selected edge when default slot content is provided.
- Multiple instances share a global reactive safe-area store that updates automatically on orientation changes, split screen, and foldable transitions.
- On Web, all edges except `header` combine calculated pixels with CSS `env(safe-area-inset-*)` via `max()` for full-screen mobile browsers.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| position | `'top' \| 'bottom' \| 'header' \| 'left' \| 'right'` | `'bottom'` | Target safe-area edge; `header` spans status bar plus navigation bar (aligned to WeChat capsule) |
| placement | `'top' \| 'bottom' \| 'header' \| 'left' \| 'right' \| ''` | `''` | Alias for `position`; takes precedence when non-empty |
| minHeight | `number` | `0` | Minimum floor dimension in px; uses `max(inset, minHeight)` so edge-to-edge screens avoid double spacing |
| extra | `number` | `0` | Extra offset in px added on top of the resolved safe-area size |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Slots

| Slot | Description |
| --- | --- |
| default | Optional wrapped content; applies safe-area `padding` to the configured edge instead of rendering an empty spacer |

## Exposed methods and refs

| Member | Description |
| --- | --- |
| `refresh(): void` | Re-queries window and safe-area metrics immediately and updates the shared store |
| `metrics` | Reactive `Ref<MsSafeAreaMetrics>` containing `top`, `bottom`, `left`, `right`, `statusBarHeight`, `navBarHeight`, `headerHeight`, `capsuleRightWidth`, and viewport size |
| `size` | Reactive `ComputedRef<number>` for the resolved dimension in px (including `minHeight` and `extra`) |
