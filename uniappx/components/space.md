---
title: Space 间距
demo: pages/demo/basic/space
---

# Space 间距

横向或纵向间距布局容器，统一子元素间隔并支持自动换行。

## 基础用法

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

## 使用要点

- Web 与微信小程序走原生 CSS `gap`，App 端自动同步子节点边距并清零尾项留白。
- `wrap` 仅在水平排布生效，App 端以内层负边距抵消换行余量，避免外容器溢出。
- App 端若通过跨层逻辑异步增删子元素，可在 `nextTick` 后调用 `sync()` 重新对齐。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 子元素排列方向：`horizontal`（横向）或 `vertical`（纵向） |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| number` | `'md'` | 间距档位（`xs=4` / `sm=8` / `md=12` / `lg=16` / `xl=24`）或像素数（未传继承 `<ms-config-provider>`） |
| align | `'start' \| 'center' \| 'end' \| 'stretch'` | `'center'` | 交叉轴对齐方式 |
| justify | `'start' \| 'center' \| 'end' \| 'between' \| 'around'` | `'start'` | 主轴对齐方式 |
| wrap | `boolean` | `false` | 水平排列时是否允许自动换行 |
| fill | `boolean` | `false` | 是否占满父容器宽度（`direction="vertical"` 时默认占满） |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 需要统一管理间距的子元素列表 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `sync(): void` | 在 App 端立即重新同步直接子节点的 `margin-right` 与 `margin-bottom`（Web / 小程序为空操作） |
