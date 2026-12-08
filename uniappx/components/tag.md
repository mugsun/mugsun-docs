---
title: Tag 标签
demo: pages/demo/basic/tag
---

# Tag 标签

用于标记状态、分类或筛选条件。

## 标签类型

```vue
<template>
  <ms-tag>默认</ms-tag>
  <ms-tag theme="primary">主要</ms-tag>
  <ms-tag theme="success">成功</ms-tag>
  <ms-tag theme="warning">警告</ms-tag>
  <ms-tag theme="danger">危险</ms-tag>
</template>
```

## 标签样式

```vue
<template>
  <ms-tag variant="light" theme="primary">浅色</ms-tag>
  <ms-tag variant="solid" theme="primary">填充</ms-tag>
  <ms-tag variant="outline" theme="primary">描边</ms-tag>
  <ms-tag variant="light-outline" theme="primary">浅色描边</ms-tag>
</template>
```

## 尺寸与形状

```vue
<template>
  <ms-tag size="sm" theme="primary">小号</ms-tag>
  <ms-tag size="md" theme="primary">中号</ms-tag>
  <ms-tag size="lg" theme="primary">大号</ms-tag>

  <ms-tag shape="square" theme="primary">方形</ms-tag>
  <ms-tag shape="round" theme="primary">圆角</ms-tag>
  <ms-tag shape="mark" variant="outline" theme="primary">标记</ms-tag>
</template>
```

## 图标、截断与禁用

```vue
<template>
  <ms-tag icon="star" theme="warning">精选</ms-tag>
  <ms-tag icon="shield" variant="solid" theme="success">已认证</ms-tag>
  <ms-tag theme="primary" :max-width="96">超长文案省略展示</ms-tag>
  <ms-tag disabled theme="primary">禁用</ms-tag>
</template>
```

## 可选与可关闭

```vue
<template>
  <ms-tag checkable theme="primary">可选标签</ms-tag>
  <ms-tag checkable :checked="true" theme="primary">默认选中</ms-tag>
  <ms-tag v-if="show" variant="solid" theme="primary" closable @close="show = false">可关闭</ms-tag>
</template>

<script setup lang="ts">
const show = ref(true)
</script>
```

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
| checkable | `boolean` | `false` | 是否可点击切换选中态（支持非受控与受控） |
| checked | `boolean` | `false` | 是否选中，可用 `v-model:checked` |
| maxWidth | `number` | `0` | 最大宽度（px），超出省略；`0` 不限制 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击标签时触发，禁用时不触发 |
| close | — | 点击关闭按钮时触发 |
| update:checked | `value: boolean` | `checkable` 时点击触发 |
| change | `value: boolean` | `checkable` 时点击触发，`value` 为新状态 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 标签文字 |
