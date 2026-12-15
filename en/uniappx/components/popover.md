---
title: Popover
demo: pages/demo/feedback/popover
---

# Popover

`ms-popover` is a popover. Put the trigger element in the default slot, and set the popover content with the `content` prop or the `content` slot.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与自定义内容 -->
  <ms-popover v-model:visible="showArrow" content="带箭头气泡" placement="top">
    <ms-button size="sm" variant="outline" theme="primary" @click="mark('arrow')">带箭头</ms-button>
  </ms-popover>
  <ms-popover v-model:visible="showNoArrow" content="不带箭头气泡" placement="top" :show-arrow="false">
    <ms-button size="sm" variant="outline" theme="primary" @click="mark('no-arrow')">无箭头</ms-button>
  </ms-popover>
  <ms-popover v-model:visible="showCustom" placement="top">
    <template #content>
      <view>
        <text>新建文档</text>
        <text>扫一扫</text>
        <text>帮助中心</text>
      </view>
    </template>
    <ms-button size="sm" variant="outline" theme="primary" @click="mark('custom')">自定义列表</ms-button>
  </ms-popover>
  <!-- 气泡主题 -->
  <ms-popover v-model:visible="showDark" content="深色气泡" theme="dark">
    <ms-button size="sm" variant="outline" @click="mark('dark')">深色</ms-button>
  </ms-popover>
  <ms-popover v-model:visible="showLight" content="浅色气泡" theme="light">
    <ms-button size="sm" variant="outline" @click="mark('light')">浅色</ms-button>
  </ms-popover>
  <ms-popover v-model:visible="showBrand" content="品牌气泡" theme="brand">
    <ms-button size="sm" variant="outline" @click="mark('brand')">品牌</ms-button>
  </ms-popover>
  <!-- 六向定位 -->
  <ms-popover v-model:visible="showTopLeft" content="顶部左" placement="top-left">
    <ms-button size="sm" variant="outline" @click="mark('top-left')">上左</ms-button>
  </ms-popover>
  <ms-popover v-model:visible="showTop" content="顶部中" placement="top">
    <ms-button size="sm" variant="outline" @click="mark('top')">上中</ms-button>
  </ms-popover>
  <ms-popover v-model:visible="showTopRight" content="顶部右" placement="top-right">
    <ms-button size="sm" variant="outline" @click="mark('top-right')">上右</ms-button>
  </ms-popover>
  <!-- 交互与程序控制 -->
  <ms-popover v-model:visible="showLocked" content="点外部不会关闭，再次点击按钮关闭" :close-on-click-outside="false">
    <ms-button size="sm" variant="outline" theme="primary" @click="mark('locked')">点外不关</ms-button>
  </ms-popover>
  <ms-popover ref="ctrlPopover" v-model:visible="showProgram" content="程序化打开的气泡">
    <view>
      <text>锚点</text>
    </view>
  </ms-popover>
</template>

<script setup lang="ts">
const showArrow = ref(false)

const showBrand = ref(false)

const showCustom = ref(false)

const showDark = ref(false)

const showLight = ref(false)

const showLocked = ref(false)

const showNoArrow = ref(false)

const showProgram = ref(false)

const showTop = ref(false)

const showTopLeft = ref(false)

const showTopRight = ref(false)

function mark(tag: string) : void {
  console.log('mark')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| content | `string` | `''` | Text in the popover; use the `content` slot for richer content |
| placement | `'top' \| 'top-left' \| 'top-right' \| 'bottom' \| 'bottom-left' \| 'bottom-right'` | `'top'` | Position of the popover relative to the trigger |
| theme | `'dark' \| 'light' \| 'brand' \| 'success' \| 'warning' \| 'error'` | `'dark'` | Color scheme |
| showArrow | `boolean` | `true` | Whether to show arrow |
| closeOnClickOutside | `boolean` | `true` | Whether tapping outside the popover closes it |
| zIndex | `number` | `900` | z-index |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the popover opens or closes; used by `v-model:visible` |
| visible-change | `value: boolean` | Fires when the popover opens or closes |

## Slots

| Slot | Description |
| --- | --- |
| default | Trigger element; a tap shows or hides the popover |
| content | Custom popover content; `content` by default |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Shows the popover; requires `v-model:visible` |
| `close()` | Hides the popover; requires `v-model:visible` |
