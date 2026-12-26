---
title: Rolling Number
demo: pages/demo/display/rolling-number
---

# Rolling Number

`ms-rolling-number` displays a number with a rolling animation; when `value` changes it animates from the current value to the new one.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础滚动 -->
  <ms-rolling-number :value="decimalVal" />
  <!-- 千分位、语义色与尺寸 -->
  <ms-rolling-number :value="moneyVal" grouping prefix="¥" :decimals="2" size="lg" tone="primary" />
  <ms-rolling-number :value="suffixVal" suffix="%" :decimals="1" size="md" tone="success" />
  <ms-rolling-number :value="-128.4" prefix="¥" :decimals="1" size="sm" tone="danger" />
  <!-- 手动控制与关闭动画 -->
  <ms-rolling-number
    ref="ctrlRef"
    :value="ctrlTarget"
    :start="0"
    :duration="1600"
    grouping
    size="md"
    tone="primary"
    @complete="onCtrlComplete"
  />
  <ms-rolling-number :value="staticVal" :animated="false" :decimals="0" size="sm" />
  <!-- 逐位滚筒模式 -->
  <ms-rolling-number
    mode="roll"
    :value="rollVal"
    :start="88"
    :duration="650"
    grouping
    prefix="¥"
    size="md"
    tone="primary"
  />
</template>

<script setup lang="ts">
const ctrlTarget = ref(9860)

const decimalVal = ref(2023.2)

const moneyVal = ref(12880.5)

const rollVal = ref(99)

const staticVal = ref(100)

const suffixVal = ref(68.5)

function onCtrlComplete() : void {
  console.log('onCtrlComplete')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `number` | `0` | Target number |
| start | `number` | `0` | Number shown initially; after mount it rolls from this to `value` |
| duration | `number` | `400` | Animation duration (ms) |
| decimals | `number` | `-1` | Decimal places; `-1` follows the decimals of `value` |
| grouping | `boolean` | `false` | Whether to show thousands separators |
| prefix | `string` | `''` | Prefix text |
| suffix | `string` | `''` | Suffix text |
| animated | `boolean` | `true` | Whether to animate; `false` jumps straight to the new value |
| size | `'md' \| 'lg'` | `'md'` | Size |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| start | — | Fires when the animation starts |
| complete | — | Fires when the number reaches the target, also without animation |
| change | `value: number` | Fires on every update of the displayed number; `value` is the number currently shown |
