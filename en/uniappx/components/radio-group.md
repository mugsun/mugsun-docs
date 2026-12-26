---
title: Radio Group
demo: pages/demo/form/radio
---

# Radio Group

`ms-radio-group` groups [`ms-radio`](./radio) options so that only one can be selected. Its `v-model` holds the `value` of the selected option.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-radio-group v-model="basicVal" @change="onChange">
    <ms-radio value="a" label="选项一" block />
    <ms-radio value="b" label="选项二" content="附带补充说明文案" block />
    <ms-radio value="c" label="选项三" block />
  </ms-radio-group>
  <!-- 横向与可取消 -->
  <ms-radio-group v-model="horizVal" horizontal allow-uncheck>
    <ms-radio value="1" label="微信" />
    <ms-radio value="2" label="支付宝" />
    <ms-radio value="3" label="银行卡" />
  </ms-radio-group>
  <!-- 图标样式与右侧勾选 -->
  <ms-radio-group v-model="styleVal">
    <ms-radio value="circle" label="圆形勾选（默认）" icon="circle" placement="right" block />
    <ms-radio value="dot" label="圆点样式" icon="dot" placement="right" block />
    <ms-radio value="line" label="线条勾选" icon="line" placement="right" block />
  </ms-radio-group>
  <!-- 禁用态 -->
  <ms-radio-group model-value="a" disabled horizontal>
    <ms-radio value="a" label="禁用已选" />
    <ms-radio value="b" label="禁用未选" />
  </ms-radio-group>
</template>

<script setup lang="ts">
const basicVal = ref('a')

const horizVal = ref('1')

const styleVal = ref('circle')

function onChange(val: string) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | `value` of the selected option; bind with `v-model` |
| disabled | `boolean` | `false` | Whether to disable the whole group |
| horizontal | `boolean` | `false` | Whether to lay options out horizontally with 20px spacing, wrapping when needed |
| allowUncheck | `boolean` | `false` | Whether tapping the selected option clears it |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string` | Fires when the selection changes; used by `v-model` |
| change | `value: string` | Fires when the selection changes; `value` is the selected option's value, or an empty string when cleared |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-radio` options here |
