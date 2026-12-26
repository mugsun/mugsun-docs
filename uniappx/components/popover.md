---
title: Popover 气泡
demo: pages/demo/feedback/popover
---

# Popover 气泡

`ms-popover` 是气泡提示。触发元素放在默认插槽中，气泡内容通过 `content` 属性或 `content` 插槽设置。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示 |
| content | `string` | `''` | 气泡里的文字；更复杂的内容用 `content` 插槽 |
| placement | `'top' \| 'top-left' \| 'top-right' \| 'bottom' \| 'bottom-left' \| 'bottom-right'` | `'top'` | 气泡相对触发元素的位置 |
| theme | `'dark' \| 'light' \| 'brand' \| 'success' \| 'warning' \| 'error'` | `'dark'` | 配色 |
| showArrow | `boolean` | `true` | 是否显示箭头 |
| closeOnClickOutside | `boolean` | `true` | 点击气泡以外的区域是否关闭 |
| zIndex | `number` | `900` | 层级 z-index |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `value: boolean` | 显示状态变化时触发，用于 `v-model:visible` |
| visible-change | `value: boolean` | 显示状态变化时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 触发元素，点击后显示或隐藏气泡 |
| content | 自定义气泡内容，默认显示 `content` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 显示气泡，需配合 `v-model:visible` |
| `close()` | 隐藏气泡，需配合 `v-model:visible` |
