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
import type { MsSize } from '@/uni_modules/ms-ui/types'

const sizeValues: MsSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const sizePxList = [4, 8, 12, 16, 24]

const sizeIndex = ref(2)

const activeSize = computed((): MsSize => sizeValues[sizeIndex.value])

const followed = ref(false)

const sizeLabels = ['极小', '小', '中', '大', '特大']

function toggleFollow(): void {
  followed.value = !followed.value
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Web and WeChat Mini Program use native CSS `row-gap`/`column-gap`, while App platforms sync child margins directly and zero out trailing whitespace.
- `wrap` applies only to `direction="horizontal"` and offsets trailing wrapped margins with an inner negative-margin wrapper on App.
- If App children change asynchronously without triggering a parent re-render, call `sync()` after `nextTick` to refresh spacing.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | Stack direction (`horizontal` or `vertical`) |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| number` | `'md'` | Gap token (`xs=4`, `sm=8`, `md=12`, `lg=16`, `xl=24`) or pixel value (inherits from `<ms-config-provider>` when omitted) |
| align | `'start' \| 'center' \| 'end' \| 'stretch'` | `'center'` | Cross-axis alignment |
| justify | `'start' \| 'center' \| 'end' \| 'between' \| 'around'` | `'start'` | Main-axis alignment |
| wrap | `boolean` | `false` | Wraps items onto multiple lines when `direction` is `horizontal` |
| fill | `boolean` | `false` | Expands container to full parent width (implicit when `direction` is `vertical`) |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Slots

| Slot | Description |
| --- | --- |
| default | Child items arranged with uniform spacing |

## Methods

| Method | Description |
| --- | --- |
| `sync(): void` | Re-applies direct child `margin-right` and `margin-bottom` values on App platforms (no-op on Web and Mini Program) |
