---
title: Overlay 遮罩
demo: pages/demo/basic/overlay
---

# Overlay 遮罩

`ms-overlay` 是全屏半透明遮罩，是各类弹出层的基础组件。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <ms-overlay
    v-model:visible="showBase"
    @click="onBaseMaskClick"
  />
  <ms-overlay
    ref="customOverlay"
    v-model:visible="showCustom"
    :dim="customDim"
    :closable="customClosable"
    :blur="customBlur"
    :show-close="customShowClose"
    :close-position="customClosePos"
    :full-screen="customFullScreen"
    @close="onOverlayClose"
  >
    <view>
      <text>{{ customTitle }}</text>
      <text>{{ customText }}</text>
      <view v-if="!customShowClose">
        <ms-button size="sm" theme="primary" block @click="closeCustom">知道了</ms-button>
      </view>
    </view>
  </ms-overlay>
</template>

<script setup lang="ts">
type ClosePos = 'bottom' | 'top-right'

type Dim = 'light' | 'normal' | 'heavy'

const customBlur = ref(false)

const customClosable = ref(true)

const customClosePos = ref('bottom' as ClosePos)

const customDim = ref('normal' as Dim)

const customFullScreen = ref(false)

const customShowClose = ref(false)

const showBase = ref(false)

const showCustom = ref(false)

function onBaseMaskClick() : void {
  console.log('onBaseMaskClick')
}

function onOverlayClose() : void {
  console.log('onOverlayClose')
}

function closeCustom() : void {
  console.log('closeCustom')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | 是否显示，支持 `v-model` 与 `v-model:visible` |
| closable | `boolean` | `true` | 点击遮罩或按 Esc 是否关闭 |
| zIndex | `number` | `0` | 层级 z-index（`0` 时由全局弹层栈自动分配） |
| dim | `'light' \| 'normal' \| 'heavy'` | `'normal'` | 遮罩深浅：light 浅 / normal 常规 / heavy 深 |
| duration | `number` | `200` | 过渡时长（ms） |
| blur | `boolean` | `false` | 开启背景毛玻璃虚化（Web / 小程序生效） |
| lockScroll | `boolean` | `true` | 是否锁定背景滚动 |
| keepAlive | `boolean` | `false` | 关闭后是否保留插槽子树 |
| showClose | `boolean` | `false` | 是否展示快捷关闭圆形按钮 |
| closePosition | `'bottom' \| 'top-right'` | `'bottom'` | 关闭按钮位置 |
| fullScreen | `boolean` | `true` | Web 端是否从 `top: 0` 完整覆盖原生导航栏 |
| haptic | `boolean` | `true` | 是否启用轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击遮罩时触发 |
| close | — | 遮罩关闭时触发 |
| open | — | 淡入动画结束后触发 |
| update:visible | `value: boolean` | 显示状态变化时触发，用于 `v-model:visible` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 遮罩上居中显示的内容 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 打开遮罩，需配合 `v-model:visible` |
| `close()` | 关闭遮罩，需配合 `v-model:visible` |
