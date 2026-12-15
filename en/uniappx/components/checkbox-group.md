---
title: Checkbox Group
demo: pages/demo/form/checkbox
---

# Checkbox Group

`ms-checkbox-group` groups checkboxes. Its `v-model` holds the selected values as a `string[]`.

It can disable the whole group, cap the number of selections with `max`, and lay items out horizontally with wrapping.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string[]` | `[]` | Bound value (v-model) |
| disabled | `boolean` | `false` | Whether to disable the whole group |
| max | `number` | `-1` | Maximum number of selections, `-1` for no limit; unselected items are disabled once the cap is reached |
| horizontal | `boolean` | `false` | Whether to lay items out horizontally with 20px spacing and wrapping |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `values: string[]` | Fires when the selection changes; used by `v-model` |
| change | `values: string[]` | Fires when the selection changes; `values` holds the selected values |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-checkbox` items here |
