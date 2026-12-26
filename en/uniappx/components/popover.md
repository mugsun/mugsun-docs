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
  <!-- 基础与快捷菜单 -->
  <ms-popover content="轻点即可弹出提示">
    <ms-button size="sm" variant="soft" theme="primary" @click="mark('default')">默认气泡</ms-button>
  </ms-popover>
  <ms-popover
    :actions="quickActions"
    placement="bottom-left"
    :overlay="true"
    @select="onActionSelect"
  >
    <ms-button id="btn-popover-actions" size="sm" variant="outline" theme="primary" @click="mark('actions')">动作菜单</ms-button>
  </ms-popover>
  <ms-popover content="不带箭头气泡" :show-arrow="false">
    <ms-button size="sm" variant="outline" @click="mark('no-arrow')">无箭头</ms-button>
  </ms-popover>
  <!-- 气泡主题 -->
  <ms-popover content="深色气泡" theme="dark">
    <ms-button size="sm" variant="outline" @click="mark('dark')">深色</ms-button>
  </ms-popover>
  <ms-popover content="浅色气泡" theme="light">
    <ms-button size="sm" variant="outline" @click="mark('light')">浅色</ms-button>
  </ms-popover>
  <ms-popover content="品牌气泡" theme="brand">
    <ms-button size="sm" variant="outline" @click="mark('brand')">品牌</ms-button>
  </ms-popover>
  <!-- 六向定位 -->
  <ms-popover content="顶部左对齐" placement="top-left">
    <ms-button size="sm" variant="outline" @click="mark('top-left')">上左</ms-button>
  </ms-popover>
  <ms-popover content="顶部居中" placement="top">
    <ms-button size="sm" variant="outline" @click="mark('top')">上中</ms-button>
  </ms-popover>
  <ms-popover content="顶部右对齐" placement="top-right">
    <ms-button size="sm" variant="outline" @click="mark('top-right')">上右</ms-button>
  </ms-popover>
  <!-- 视口边缘自动翻向 -->
  <ms-popover content="顶部空间不足自动翻到下方" placement="top">
    <ms-button size="sm" variant="outline" theme="primary" @click="mark('flip-top')">朝上自动翻</ms-button>
  </ms-popover>
  <ms-popover content="底部空间不足自动翻到上方" placement="bottom">
    <ms-button size="sm" variant="outline" theme="primary" @click="mark('flip-bottom')">朝下自动翻</ms-button>
  </ms-popover>
  <ms-popover content="关闭自动翻向，保持朝上" placement="top" :auto-flip="false">
    <ms-button size="sm" variant="outline" @click="mark('no-flip')">关闭自动翻</ms-button>
  </ms-popover>
</template>

<script setup lang="ts">
const quickActions = [
  { text: '新建文档', icon: 'document', value: 'new' },
  { text: '扫一扫', icon: 'scan', value: 'scan' },
  { text: '分享链接', icon: 'share', value: 'share', disabled: true },
  { text: '删除条目', icon: 'trash', value: 'delete', danger: true },
]

function mark(tag: string) : void {
  console.log('mark')
}

function onActionSelect(e: Record<string, any>) : void {
  console.log('onActionSelect')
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
