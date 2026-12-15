---
title: Stepper
demo: pages/demo/form/stepper
---

# Stepper

`ms-stepper` is a numeric stepper with four styles (circular gray, filled, outlined and plain) in three sizes. It supports step, minimum and maximum values, and decimal places.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `number` | `0` | Bound value (v-model) |
| min | `number` | `0` | Minimum |
| max | `number` | `100` | Maximum |
| step | `number` | `1` | Step |
| precision | `number` | `0` | Decimal places |
| theme | `'normal' \| 'filled' \| 'outline' \| 'plain'` | `'normal'` | Style: `normal` circular gray buttons (default) / `filled` square filled / `outline` circular outlined / `plain` borderless without background |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |
| disabled | `boolean` | `false` | Whether disabled |
| disableInput | `boolean` | `false` | Whether typing in the input is disabled; the buttons still work |
| longPress | `boolean` | `true` | Whether holding a button keeps stepping |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: number` | Fires when the value changes; used by `v-model` |
| change | `value: number` | Fires when the value changes; `value` is the new value |
| overlimit | `type: string` | Fires on an attempt to step past the minimum or maximum; `type` is `minus` or `plus` |
