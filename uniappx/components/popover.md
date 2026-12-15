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
