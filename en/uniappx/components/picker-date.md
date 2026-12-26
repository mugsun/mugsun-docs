---
title: Picker Date
demo: pages/demo/form/picker-date
---

# Picker Date

`ms-picker-date` is a wheel picker for dates and times. `mode` sets how fine the selection goes, from year down to second.

`value` is the leading part of `YYYY-MM-DD HH:mm:ss` cut at `mode`, for example `2026-05` when `mode="month"`.

The component does not change `value`; update it in the `confirm` event.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 弹层选择 -->
  <ms-picker-date
    v-model:value="dateText"
    mode="date"
    title="选择日期"
    @confirm="onDateConfirm"
    @cancel="onDateCancel"
  >
    <ms-cell title="年月日" :note="dateText" arrow />
  </ms-picker-date>
  <ms-picker-date
    v-model:value="monthText"
    mode="month"
    title="选择月份"
  >
    <ms-cell title="年月" :note="monthText" arrow />
  </ms-picker-date>
  <ms-picker-date
    v-model:value="minuteText"
    mode="minute"
    title="选择时分"
  >
    <ms-cell title="年月日时分" :note="minuteText" arrow />
  </ms-picker-date>
  <!-- 内嵌滚轮 -->
  <ms-picker-date
    v-model:value="inlineText"
    mode="date"
    :start-year="2024"
    :end-year="2028"
    title="选择日期"
    :use-popup="false"
    @confirm="onInlineConfirm"
  />
  <!-- 紧凑无头部 -->
  <ms-picker-date
    v-model:value="compactText"
    mode="month"
    :header="false"
    :item-height="36"
    :visible-item-count="3"
    :use-popup="false"
  />
</template>

<script setup lang="ts">
const compactText = ref('2026-03')

const dateText = ref('2026-03-15')

const inlineText = ref('2026-03-15')

const minuteText = ref('2026-03-15 09:30')

const monthText = ref('2026-03')

function onDateConfirm(value: string) : void {
  console.log('onDateConfirm')
}

function onDateCancel() : void {
  console.log('onDateCancel')
}

function onInlineConfirm(value: string) : void {
  console.log('onInlineConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `string` | `''` | Selected value: the leading part of `YYYY-MM-DD HH:mm:ss` cut at `mode`. Works with `v-model:value` |
| mode | `string` | `'date'` | Finest level to pick: year / month / date / hour / minute / second |
| startYear | `number` | `2020` | First selectable year |
| endYear | `number` | `2030` | Last selectable year |
| minuteStep | `number` | `1` | Step between minute values |
| visible | `boolean` | `false` | Whether it is shown; applies when `usePopup` is `true`. Works with `v-model:visible` |
| title | `string` | `''` | Title |
| cancelText | `string` | `'取消'` | Cancel button text; the default is Chinese for "Cancel" |
| confirmText | `string` | `'确定'` | OK button text; the default is Chinese for "OK" |
| header | `boolean` | `true` | Whether to show the header |
| itemHeight | `number` | `44` | Item height (px) |
| visibleItemCount | `number` | `5` | Number of visible items |
| usePopup | `boolean` | `true` | Whether it opens from the bottom; `false` embeds it in the page |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the picker opens or closes; used by `v-model:visible` |
| update:value | `value: string` | Fires on confirm or inline scroll change; used by `v-model:value` |
| change | `value: string` | Fires while scrolling; `value` is the current value in the panel, not confirmed yet |
| pick | `value: string` | Fires together with `change`, with the same argument |
| confirm | `value: string` | Fires when OK is tapped; `value` is the selected value |
| cancel | — | Fires when Cancel is tapped; the panel returns to `value` |
| close | — | Fires when the popup closes |

## Slots

| Slot | Description |
| --- | --- |
| default | Trigger element that opens the picker on tap; not rendered when `usePopup` is `false` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getValue(): string` | Returns the current value in the panel |
| `confirm()` | Confirms the current selection, same as tapping OK |
| `cancel()` | Cancels the selection, same as tapping Cancel |
| `open()` | Opens the picker |
| `close()` | Closes the picker |
