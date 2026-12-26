---
title: Slider
demo: pages/demo/form/slider
---

# Slider

`ms-slider` is a single- or dual-handle slider with two track styles, thin and capsule.

A single handle binds a number with `v-model`. For two handles, turn on `range` and bind `[low, high]` with `v-model:rangeValue`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与胶囊 -->
  <ms-slider v-model="vBase" label show-tooltip :format-tooltip="formatPct" />
  <ms-slider v-model="vCapsule" theme="capsule" label show-extreme-value />
  <!-- 刻度与步长 -->
  <ms-slider v-model="vStep" :step="20" :marks="marks" label />
  <ms-slider v-model="vDecimal" :min="0" :max="1" :step="0.1" label />
  <!-- 双游标区间 -->
  <ms-slider range v-model:range-value="vUnit" :min="5" :max="50" label show-tooltip unit="K" />
  <ms-slider
    range
    theme="capsule"
    v-model:range-value="vCapRange"
    label
    show-extreme-value
  />
  <!-- 禁用状态 -->
  <ms-slider :model-value="35" label disabled />
</template>

<script setup lang="ts">
function formatPct(val: number): string {
  return val.toString() + '%'
}

const marks = ref<number[]>([0, 20, 40, 60, 80, 100] as number[])

const vBase = ref(25)

const vCapsule = ref(55)

const vDecimal = ref(0.3)

const vStep = ref(60)
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `number` | `0` | Bound value (v-model) |
| rangeValue | `number[]` | `[]` | The `[low, high]` range in dual-handle mode. Works with `v-model:rangeValue` |
| range | `boolean` | `false` | Whether to use two handles to select a range |
| min | `number` | `0` | Minimum |
| max | `number` | `100` | Maximum |
| step | `number` | `1` | Step |
| disabled | `boolean` | `false` | Whether disabled |
| label | `boolean` | `false` | Whether to show the current value on the right; reserves width for the max digit count so the track does not shift while dragging |
| showExtremeValue | `boolean` | `false` | Whether to show min/max at both ends |
| unit | `string` | `''` | Suffix unit for values (such as `'K'`), shown on the right label, range and extreme values |
| marks | `number[]` | `[]` | Values at which tick marks are drawn on the track |
| theme | `'default' \| 'capsule'` | `'default'` | Track style: default (thin) / capsule |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: number` | Fires when the single-handle value changes; used by `v-model` |
| update:rangeValue | `value: number[]` | Fires when the range changes; used by `v-model:rangeValue` |
| change | `value: number \| number[]` | Fires when the value changes: a number for a single handle, `[low, high]` for two |
| dragstart | `value: number \| number[]` | Fires when dragging starts, with the current value |
| dragend | `value: number \| number[]` | Fires when dragging ends, with the current value |
