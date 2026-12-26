---
title: Stepper 步进
demo: pages/demo/form/stepper
---

# Stepper 步进

`ms-stepper` 是数字步进器，有默认圆形灰底、填充、描边和无底色四种样式及三种尺寸，支持步长、上下限和小数位数。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 外观风格 -->
  <ms-stepper v-model="vRound" />
  <ms-stepper v-model="vFilled" theme="filled" />
  <ms-stepper v-model="vOutline" theme="outline" />
  <!-- 步长与小数 -->
  <ms-stepper v-model="vStep" :step="5" :max="50" />
  <ms-stepper v-model="vDecimal" :step="0.1" :precision="1" :min="0" :max="10" />
  <ms-stepper v-model="vOver" :min="0" :max="1" @overlimit="onOverlimit" />
  <!-- 三种尺寸 -->
  <ms-stepper v-model="vSize" size="sm" />
  <ms-stepper v-model="vSize" size="md" />
  <ms-stepper v-model="vSize" size="lg" />
  <!-- 禁用与限制 -->
  <ms-stepper v-model="vLock" disable-input />
  <ms-stepper :model-value="3" disabled />
</template>

<script setup lang="ts">
const vDecimal = ref(1.5)

const vFilled = ref(3)

const vLock = ref(2)

const vOutline = ref(3)

const vOver = ref(0)

const vRound = ref(3)

const vSize = ref(3)

const vStep = ref(10)

function onOverlimit(dir: string) : void {
  console.log('onOverlimit')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `number` | `0` | 绑定值（v-model） |
| min | `number` | `0` | 最小值 |
| max | `number` | `100` | 最大值 |
| step | `number` | `1` | 步长 |
| precision | `number` | `0` | 小数位数 |
| theme | `'normal' \| 'filled' \| 'outline' \| 'plain'` | `'normal'` | 样式：`normal` 圆形灰底按钮（默认）/ `filled` 填充方块 / `outline` 圆形描边 / `plain` 无底色 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| disabled | `boolean` | `false` | 是否禁用 |
| disableInput | `boolean` | `false` | 是否禁止在输入框里输入，加减按钮仍然可用 |
| longPress | `boolean` | `true` | 长按加减按钮是否连续加减 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `value: number` | 数值变化时触发，用于 `v-model` |
| change | `value: number` | 数值变化时触发，`value` 是新的数值 |
| overlimit | `type: string` | 已到上限或下限时继续加减会触发，`type` 为 `minus` 或 `plus` |
