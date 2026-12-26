---
title: Weekbar
demo: pages/demo/form/weekbar
---

# Weekbar

`ms-weekbar` is a week selector that shows seven days in a row and switches weeks with the left and right buttons.

Bind the selected date with `v-model`, in `YYYY-MM-DD` format.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认与回到今天 -->
  <ms-weekbar v-model="defaultDate" @change="onBasicChange" />
  <ms-weekbar
    ref="jumpRef"
    v-model="basicDate"
    show-month
    show-today-btn
    @change="onBasicChange"
    @weekchange="onWeekChange"
  />
  <!-- 圆形选中与周日起始 -->
  <ms-weekbar v-model="circleDate" mode="circular" :first-day="6" @change="onCircleChange" />
  <ms-weekbar v-model="plainDate" :show-action="false" mode="none" @change="onPlainChange" />
  <!-- 打点、范围限制与禁用 -->
  <ms-weekbar
    v-model="rangeDate"
    :marked-dates="marked"
    :disabled-dates="banned"
    :start-date="rangeStart"
    :end-date="rangeEnd"
    @change="onRangeChange"
  />
  <ms-weekbar v-model="basicDate" :disabled="true" />
</template>

<script setup lang="ts">
const banned = ['2026-09-02', '2026-09-03']

const basicDate = ref('2026-08-31')

const circleDate = ref('2026-09-02')

const defaultDate = ref('2026-08-31')

const marked = ['2026-09-01', '2026-09-04']

const plainDate = ref('2026-08-31')

const rangeDate = ref('2026-08-31')

const rangeEnd = '2026-09-05'

const rangeStart = '2026-08-30'

function onBasicChange(value: string) : void {
  console.log('onBasicChange')
}

function onWeekChange(dates: string[]) : void {
  console.log('onWeekChange')
}

function onCircleChange(value: string) : void {
  console.log('onCircleChange')
}

function onPlainChange(value: string) : void {
  console.log('onPlainChange')
}

function onRangeChange(value: string) : void {
  console.log('onRangeChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Selected date in `YYYY-MM-DD` format |
| startDate | `string` | `''` | First selectable date, inclusive |
| endDate | `string` | `''` | Last selectable date, inclusive |
| mode | `string` | `'rect'` | Selected style: rect (rounded block) / circular / none (color only) |
| firstDay | `number` | `0` | First day of the week; `0` is Monday and `6` is Sunday |
| showAction | `boolean` | `true` | Whether to show the previous and next buttons |
| markedDates | `string[]` | `[]` | Dates marked with a dot below |
| disabledDates | `string[]` | `[]` | Disabled dates; still shown but not tappable |
| autoSelectToday | `boolean` | `true` | Whether today is selected by default when `modelValue` is empty |
| disabled | `boolean` | `false` | Whether it is disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string` | Fires when the selected date changes; used by `v-model` |
| change | `value: string` | Fires when the selected date changes; `value` is the date in `YYYY-MM-DD` format |
| weekchange | `dates: string[]` | Fires when the week is switched with the buttons; `dates` holds the seven dates of the new week |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getWeek(): string[]` | Returns the seven dates currently shown |
| `toToday()` | Goes back to the current week and selects today; `change` fires as well |
