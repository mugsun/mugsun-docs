---
title: Safe Area 安全区
demo: pages/demo/basic/safe-area
---

# Safe Area 安全区

自动适配状态栏、灵动岛与底部 Home 指示条高度的占位容器。

## 基础用法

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

## 使用要点

- 空内容时渲染带 `aria-hidden="true"` 的纯占位块；传入默认插槽则切换为内边距包裹。
- 多实例共享全局响应式安全区 store，横竖屏旋转、分屏与折叠屏展开时自动实时同步。
- Web 端除 `header` 外自动合并 `env(safe-area-inset-*)` 取最大值，适配全面屏浏览器。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| position | `'top' \| 'bottom' \| 'header' \| 'left' \| 'right'` | `'bottom'` | 安全区方位；`header` 为状态栏加导航栏总高（微信小程序自动对齐右上角胶囊） |
| placement | `'top' \| 'bottom' \| 'header' \| 'left' \| 'right' \| ''` | `''` | `position` 的别名，非空时优先于 `position` |
| minHeight | `number` | `0` | 最小保底尺寸（px），与真实安全区取较大值，避免无安全区设备贴边且不叠加虚高 |
| extra | `number` | `0` | 在最终安全区尺寸基础上额外追加的像素值（px） |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 包裹模式内容插槽；传入时在对应方位输出安全区 `padding`，未传时仅作纯占位容器 |

## 方法与暴露属性

| 成员 | 说明 |
| --- | --- |
| `refresh(): void` | 主动重新采集窗口与安全区指标并刷新全局共享状态 |
| `metrics` | 响应式安全区指标 `Ref<MsSafeAreaMetrics>`（含 `top`、`bottom`、`left`、`right`、`statusBarHeight`、`navBarHeight`、`headerHeight`、`capsuleRightWidth` 等） |
| `size` | 当前方位最终生效尺寸 `ComputedRef<number>`（px，已合并 `minHeight` 与 `extra`） |
