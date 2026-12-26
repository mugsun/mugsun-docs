---
title: Checkbox 多选
demo: pages/demo/form/checkbox
---

# Checkbox 多选

用于在一组选项中多选，支持上限控制、多种图标形态与半选状态。

## 基础用法

在 `ms-checkbox-group` 上绑定 `string[]` 数组。

```vue
<template>
  <ms-checkbox-group v-model="selected">
    <ms-checkbox value="a" label="多选项一" block />
    <ms-checkbox value="b" label="多选项二" content="支持附带次要描述" block />
    <ms-checkbox value="c" label="多选项三" block />
  </ms-checkbox-group>
</template>

<script setup lang="ts">
const selected = ref(['a'] as string[])
</script>
```

## 横向与上限控制

设置 `horizontal` 横向排布，`max` 限制最多可选数量。

```vue
<template>
  <ms-checkbox-group v-model="roles" :max="2" horizontal>
    <ms-checkbox value="fe" label="前端" />
    <ms-checkbox value="be" label="后端" />
    <ms-checkbox value="mobile" label="移动端" />
  </ms-checkbox-group>
</template>

<script setup lang="ts">
const roles = ref(['fe'] as string[])
</script>
```

## 图标样式与半选

通过 `icon` 切换 `square`、`circle`、`line`；使用 `indeterminate` 表示全选半态。

```vue
<template>
  <ms-checkbox v-model="all" :indeterminate="partial" label="全选" />
  <ms-checkbox v-model="agreed" icon="circle" label="圆形勾选" />
</template>

<script setup lang="ts">
const all = ref(false)
const partial = ref(true)
const agreed = ref(true)
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | 单独使用时的选中状态（支持 `v-model`） |
| value | `string` | `''` | 在 `ms-checkbox-group` 中的选项值 |
| label | `string` | `''` | 主标签文案 |
| content | `string` | `''` | 次要说明文案 |
| contentDisabled | `boolean` | `false` | 点击文案区不触发切换，仅点击图标有效 |
| disabled | `boolean` | `false` | 是否禁用 |
| indeterminate | `boolean` | `false` | 是否为半选态 |
| icon | `'square' \| 'circle' \| 'line'` | `'square'` | 勾选图标样式 |
| placement | `'left' \| 'right'` | `'left'` | 图标相对文案位置 |
| block | `boolean` | `false` | 是否通栏显示 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | 单独使用时的状态变化 |
| change | `(value: boolean)` | 切换选中状态时触发 |
