---
title: Tag 标签
demo: pages/demo/basic/tag
---

# Tag 标签

`ms-tag` 是标签组件，用来标记状态、分类或筛选项，自带防拉宽、图标与关闭按钮。

开启 `checkable` 后支持直接点击切换（非受控），也支持 `v-model:checked` 受控；深色实心标签的关闭图标自动反白。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 开箱即用与主题 -->
  <ms-tag>默认标签</ms-tag>
  <ms-tag theme="primary">进行中</ms-tag>
  <ms-tag theme="success">已完成</ms-tag>
  <ms-tag theme="warning">待处理</ms-tag>
  <ms-tag theme="danger">已逾期</ms-tag>

  <!-- 形态、尺寸与形状 -->
  <ms-tag variant="solid" theme="primary">填充</ms-tag>
  <ms-tag variant="outline" theme="primary">描边</ms-tag>
  <ms-tag variant="light-outline" theme="primary">浅色描边</ms-tag>
  <ms-tag shape="round" theme="primary">胶囊圆角</ms-tag>

  <!-- 非受控筛选与可关闭 -->
  <ms-tag checkable theme="primary">仅看有货</ms-tag>
  <ms-tag icon="star-line" variant="solid" theme="primary" closable @close="onClose">Mugsun UI</ms-tag>
</template>

<script setup lang="ts">
function onClose(): void {
  console.log('closed')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning'` | `'default'` | 主题色 |
| variant | `'solid' \| 'light' \| 'outline' \| 'light-outline'` | `'light'` | 样式：solid / light / outline / light-outline |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| shape | `'square' \| 'round' \| 'mark'` | `'square'` | 外形：square / round / mark |
| closable | `boolean` | `false` | 是否显示关闭按钮（实心色标签自动反白） |
| disabled | `boolean` | `false` | 是否禁用 |
| icon | `string` | `''` | 图标名 |
| checkable | `boolean` | `false` | 是否可以点击切换选中态（支持非受控与受控） |
| checked | `boolean` | `false` | 是否选中，可用 `v-model:checked` |
| maxWidth | `number` | `0` | 文字的最大宽度（px），超出部分省略；`0` 表示不限制 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击标签时触发，禁用时不触发 |
| close | — | 点击关闭按钮时触发；组件不会自己消失，需要自行移除 |
| update:checked | `value: boolean` | `checkable` 时点击触发，用于 `v-model:checked` |
| change | `value: boolean` | `checkable` 时点击触发，`value` 是新的选中状态 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 标签文字 |
