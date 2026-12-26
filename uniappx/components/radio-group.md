---
title: Radio Group 单选组
demo: pages/demo/form/radio
---

# Radio Group 单选组

`ms-radio-group` 是单选框组，里面放 [`ms-radio`](./radio)，同组选项互斥。`v-model` 的值是选中项的 `value`。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-radio-group v-model="basicVal" @change="onChange">
    <ms-radio value="a" label="选项一" block />
    <ms-radio value="b" label="选项二" content="附带补充说明文案" block />
    <ms-radio value="c" label="选项三" block />
  </ms-radio-group>
  <!-- 横向、快捷数据与可取消 -->
  <ms-radio-group v-model="horizVal" horizontal allow-uncheck>
    <ms-radio value="1" label="微信" />
    <ms-radio value="2" label="支付宝" />
    <ms-radio value="3" label="银行卡" />
  </ms-radio-group>
  <ms-radio-group v-model="quickOptVal" direction="horizontal" :options="quickOptions" />
  <!-- 图标样式与右侧勾选 -->
  <ms-radio-group v-model="styleVal">
    <ms-radio value="circle" label="实心圆点（默认）" icon="circle" placement="right" block />
    <ms-radio value="dot" label="环心圆点" icon="dot" placement="right" block />
    <ms-radio value="line" label="线条勾选" icon="line" placement="right" block />
  </ms-radio-group>
  <!-- 禁用态 -->
  <ms-radio-group model-value="a" disabled horizontal>
    <ms-radio value="a" label="禁用已选" />
    <ms-radio value="b" label="禁用未选" />
  </ms-radio-group>
</template>

<script setup lang="ts">
type RadioValue = string | number | null

const basicVal = ref<RadioValue>('a')

const horizVal = ref<RadioValue>('1')

const quickOptVal = ref<RadioValue>('工作日送达')

const quickOptions = ['工作日送达', '周末送达', '放智能快递柜']

const styleVal = ref<RadioValue>('circle')

function onChange(val: RadioValue) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 选中项的 `value`，用 `v-model` 绑定 |
| disabled | `boolean` | `false` | 是否禁用整组 |
| horizontal | `boolean` | `false` | 是否横向排列，子项自带 20px 间距，放不下时自动换行 |
| allowUncheck | `boolean` | `false` | 再次点击已选中的项是否取消选中 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `value: string` | 选中项变化时触发，用于 `v-model` |
| change | `value: string` | 选中项变化时触发，`value` 是选中项的值，取消选中时为空字符串 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 放置 `ms-radio` |
