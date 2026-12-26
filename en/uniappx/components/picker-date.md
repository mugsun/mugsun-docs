---
title: Picker Date
demo: pages/demo/form/picker-date
---

# Picker Date

Multi-precision wheel picker for dates and times supporting `year` through `second` plus time-only modes, min/max clamping, minute-step alignment, and a quick Today/Now shortcut.

Use `ms-picker-date` for birthdays, timestamps, and appointment slots; for multi-day ranges or month calendars, switch to [Calendar](./calendar).

## Basic usage

The live phone preview showcases popup precision modes, inline wheels, and compact headerless layouts:

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 弹层选择 -->
  <ms-picker-date
    v-model:value="dateText"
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

## Bounds, time-only mode, and quick jump

Pass `field-label` for an instant form row trigger, and combine `min-date`, `max-date`, `minute-step`, and `show-today` for constrained booking flows:

```vue
<template>
  <ms-cell-group theme="card">
    <ms-picker-date
      v-model="bookingTime"
      mode="minute"
      min-date="2026-03-01 09:00"
      max-date="2026-06-30 18:00"
      :minute-step="15"
      show-today
      field-label="Appointment"
      title="Select Slot"
      placeholder="Choose"
    />
    <ms-picker-date
      v-model="workHour"
      mode="time"
      min-date="08:30"
      max-date="21:30"
      :minute-step="10"
      format="HH:mm"
      field-label="Shift Start"
      title="Select Time"
      :bordered="false"
    />
  </ms-cell-group>
</template>

<script setup lang="ts">
const bookingTime = ref('')
const workHour = ref('09:30')
</script>
```

::: details Cross-platform tips and gotchas
- The day column always mounts 31 static rows to avoid iOS `picker-view` column-reset glitches; days beyond the active month dim and bounce back automatically.
- Boundary comparisons run in `Date.UTC` to eliminate daylight-saving skew, and `minute-step` carries cleanly across hour and midnight boundaries.
- Confirm locks while a wheel is coasting (`@pickstart` to `@pickend`) with a `1200ms` safety release so stale dates cannot be committed.
- Viewports shorter than `460px` clamp `visibleItemCount` to `3`; inside `ms-form`, `disabled` and `readonly` states are inherited automatically.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue / value | `string` | `''` | Bound value supporting `v-model`, `v-model:value`, ISO, slash, and `HH:mm` formats |
| mode | `'year' \| 'month' \| 'date' \| 'hour' \| 'minute' \| 'second' \| 'time' \| 'time-second'` | `'date'` | Precision level including time-only `time` and `time-second` |
| startYear | `number` | `2020` | First selectable year (`minDate` year takes precedence when set) |
| endYear | `number` | `2030` | Last selectable year (`maxDate` year takes precedence when set) |
| minDate | `string` | `''` | Lower bound date or time string; out-of-range options dim and clamp |
| maxDate | `string` | `''` | Upper bound date or time string; out-of-range options dim and clamp |
| minuteStep | `number` | `1` | Minute step interval aligned strictly inside bounds |
| format | `string` | `''` | Custom output template (`YYYY`/`MM`/`DD`/`HH`/`mm`/`ss`); empty follows `mode` |
| formatter | `((type: string, value: number) => string) \| null` | `null` | Custom label formatter per column type |
| filter | `((type: string, values: number[]) => number[]) \| null` | `null` | Custom value filter per column type (for example, business hours) |
| showToday | `boolean` | `false` | Displays a quick Today / Now jump button in the header |
| todayText | `string` | `''` | Custom label for the quick jump button (auto-switches Today vs Now when empty) |
| visible | `boolean` | `false` | Popup visibility when `usePopup` is `true` (`v-model:visible`) |
| title | `string` | `''` | Header title |
| cancelText | `string` | `'(localized)'` | Cancel button label (auto-localized by locale) |
| confirmText | `string` | `'(localized)'` | Confirm button label (auto-localized by locale) |
| header | `boolean` | `true` | Renders the top action bar |
| itemHeight | `number` | `44` | Height per wheel row (px) |
| visibleItemCount | `number` | `5` | Number of visible wheel rows |
| usePopup | `boolean` | `true` | Opens inside a bottom sheet; `false` embeds inline |
| disabled | `boolean` | `false` | Blocks opening and wheel changes |
| fieldLabel | `string` | `''` | Renders a built-in `ms-cell` trigger row when no default slot is given |
| placeholder | `string` | `'(localized)'` | Placeholder for the built-in trigger row (auto-localized) |
| bordered | `boolean` | `true` | Shows bottom divider on the built-in trigger row |
| zIndex | `number` | `0` | Popup z-index (`0` auto-allocates from the layer stack) |
| haptic | `boolean` | `true` | Light haptic feedback on scroll change and confirm |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue / update:value | `(value: string)` | Syncs formatted value on confirm |
| update:visible | `(value: boolean)` | Syncs popup visibility |
| change | `(value: string)` | Fires while scrolling or jumping to today (before confirm) |
| pick | `(value: string)` | Emitted alongside `change` with the same value |
| confirm | `(value: string)` | Fires when Confirm is tapped |
| cancel | — | Fires on Cancel and reverts the wheel to the committed value |
| close | — | Fires when the popup closes |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | `{ value, disabled }` | Custom trigger element when `usePopup` is `true` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getValue(): string` | Returns the current formatted wheel value |
| `confirm()` | Confirms the current selection and emits `confirm` |
| `cancel()` | Cancels and resets the panel to the committed value |
| `open()` | Opens the bottom sheet |
| `close()` | Closes the bottom sheet |
| `goToday()` | Jumps to today or now, clamped within active bounds |
