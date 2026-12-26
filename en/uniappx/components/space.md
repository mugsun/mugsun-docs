---
title: Space
demo: pages/demo/basic/space
---

# Space

Horizontal or vertical spacing container with consistent gaps and optional wrapping.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认水平间距 -->
  <ms-space>
    <ms-button size="sm">主操作</ms-button>
    <ms-button size="sm" variant="soft">次操作</ms-button>
    <ms-button size="sm" variant="outline">更多</ms-button>
  </ms-space>
  <!-- 档位切换 -->
  <ms-space direction="vertical" size="md" align="stretch">
    <ms-segmented v-model="sizeIndex" :options="sizeLabels" block />
    <ms-space :size="activeSize" wrap>
      <ms-tag theme="primary" variant="light">设计系统</ms-tag>
      <ms-tag theme="success" variant="light">蒸汽模式</ms-tag>
      <ms-tag theme="warning" variant="light">跨端一致</ms-tag>
      <ms-tag theme="default" variant="light">自动换行</ms-tag>
      <ms-tag theme="primary" variant="light">零尾边距</ms-tag>
    </ms-space>
    <text>当前间距：{{ sizeLabels[sizeIndex] }}（{{ sizePxList[sizeIndex] }}px）</text>
  </ms-space>
  <!-- 纵向排布与对齐 -->
  <ms-space direction="vertical" size="sm" align="stretch">
    <ms-button variant="solid" block>提交订单</ms-button>
    <ms-button variant="outline" block>保存为草稿</ms-button>
  </ms-space>
  <!-- 两端对齐工具栏 -->
  <ms-space fill justify="between" align="center">
    <ms-space size="sm" align="center">
      <ms-avatar src="/static/demo-avatar-1.jpg" size="sm" />
      <text>林浅夏</text>
    </ms-space>
    <ms-button size="sm" :variant="followed ? 'outline' : 'soft'" @click="toggleFollow">
      {{ followed ? '已关注' : '关注' }}
    </ms-button>
  </ms-space>
</template>

<script setup lang="ts">
const sizeValues: MsSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const activeSize = computed((): MsSize => sizeValues[sizeIndex.value])

const followed = ref(false)

const sizeIndex = ref(2)

const sizeLabels = ['极小', '小', '中', '大', '特大']

function toggleFollow(): void {
  followed.value = !followed.value
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| direction | `'horizontal' \| 'vertical'` | - | 排列方向：horizontal \| vertical |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| number` | - | 间距档位（xs=4 / sm=8 / md=12 / lg=16 / xl=24）或像素数值 |
| align | `'start' \| 'center' \| 'end' \| 'stretch'` | - | 交叉轴对齐 |
| justify | `'start' \| 'center' \| 'end' \| 'between' \| 'around'` | - | 主轴对齐 |
| wrap | `boolean` | - | 水平排列时是否自动换行 |
| fill | `boolean` | - | 是否占满父容器宽度 |
| customClass | `string` | - | 自定义根节点类名 |

## Slots

| Slot | Description |
| --- | --- |
| default | Default content |

## Methods

| Method | Description |
| --- | --- |
| sync() | Exposed instance method `sync` |
