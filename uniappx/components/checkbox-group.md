---
title: Checkbox Group 多选组
demo: pages/demo/form/checkbox
---

# Checkbox Group 多选组

`ms-checkbox-group` 是多选框组，`v-model` 绑定已选项的值，类型为 `string[]`。

可以整组禁用、用 `max` 限制最多选几项，也可以横向排列并自动换行。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-checkbox-group v-model="basicVal" @change="onChange">
    <ms-checkbox value="a" label="多选项一" block />
    <ms-checkbox value="b" label="多选项二" content="支持附带次要描述" block />
    <ms-checkbox value="c" label="多选项三" block />
  </ms-checkbox-group>
  <!-- 横向与上限控制 -->
  <ms-checkbox-group v-model="maxVal" :max="2" horizontal>
    <ms-checkbox value="a" label="前端" />
    <ms-checkbox value="b" label="后端" />
    <ms-checkbox value="c" label="移动端" />
    <ms-checkbox value="d" label="设计" />
  </ms-checkbox-group>
  <!-- 图标样式与右侧勾选 -->
  <ms-checkbox-group v-model="styleVal">
    <ms-checkbox value="square" label="方形勾选（默认）" icon="square" placement="right" block />
    <ms-checkbox value="circle" label="圆形勾选" icon="circle" placement="right" block />
    <ms-checkbox value="line" label="线条勾选" icon="line" placement="right" block />
  </ms-checkbox-group>
</template>

<script setup lang="ts">
const basicVal = ref(['a'] as string[])

const maxVal = ref(['a', 'c'] as string[])

const styleVal = ref(['square', 'circle'] as string[])

function onChange(val: string[]) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string[]` | `[]` | 绑定值（v-model） |
| disabled | `boolean` | `false` | 是否禁用整组 |
| max | `number` | `-1` | 最多可选数量，`-1` 表示不限制；达到上限后未选项自动禁用 |
| horizontal | `boolean` | `false` | 是否横向排列，子项自带 20px 间距并自动换行 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `values: string[]` | 已选项变化时触发，用于 `v-model` |
| change | `values: string[]` | 已选项变化时触发，`values` 是当前已选项的值 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 放置 `ms-checkbox` |
