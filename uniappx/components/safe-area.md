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

function onWrapAction() : void {
  console.log('onWrapAction')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| position | `'top' \| 'bottom' \| 'header' \| 'left' \| 'right'` | - | 安全区位置：top / bottom / header / left / right |
| placement | `'top' \| 'bottom' \| 'header' \| 'left' \| 'right' \| ''` | - | position 别名：安全区位置 |
| minHeight | `number` | - | 最小保底尺寸（px，避免安卓/Web 安全区为 0 时紧贴屏幕边缘，同时不在全面屏上叠加虚高） |
| extra | `number` | - | 额外追加尺寸（px） |
| customClass | `string` | - | 外部自定义样式类 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 默认内容 |

## 方法

| 方法 | 说明 |
| --- | --- |
| metrics() | 实例方法 `metrics` |
| refresh() | 实例方法 `refresh` |
| size() | 实例方法 `size` |
