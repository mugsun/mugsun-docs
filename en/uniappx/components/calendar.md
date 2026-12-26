---
title: Calendar
demo: pages/demo/form/calendar
---

# Calendar

Month-grid date picker supporting single, multiple, and range selection with sticky continuous scrolling, preset shortcuts, span caps, and custom day badges.

Use `ms-calendar` for hotel stays, report ranges, and schedules; for wheel-based hour/minute/second picking, use [Picker Date](./picker-date).

## Basic usage

The live phone preview demonstrates inline range picking with day marks, single-month paging, and a popup calendar:

<!-- demo-snippets:start -->
```vue
<template>
  <ms-calendar
    v-model:value="inlineText"
    type="range"
    switch-mode="month"
    :use-popup="false"
    :show-confirm="false"
    min-date="2026-03-01"
    max-date="2026-03-31"
    :marks="inlineMarks"
    @change="onInlineChange"
  />
  <ms-calendar
    ref="resetCalRef"
    value="2026-04-10"
    type="single"
    switch-mode="month"
    :use-popup="false"
    :show-confirm="false"
    :auto-close="false"
    min-date="2026-04-01"
    max-date="2026-04-30"
    @change="onResetCalChange"
  />
  <ms-calendar
    v-model:visible="defaultCalVisible"
    v-model:value="defaultCalText"
    @confirm="onSingleConfirm"
  />
</template>

<script setup lang="ts">
const defaultCalText = ref('')

const defaultCalVisible = ref(false)

const inlineMarks = [
  { date: '2026-03-12', prefix: '', suffix: '¥60' } as Record<string, any>,
  { date: '2026-03-15', prefix: '休', suffix: '' } as Record<string, any>,
]

const inlineText = ref('2026-03-10,2026-03-18')

function onInlineChange(v: string) : void {
  console.log('onInlineChange')
}

function onResetCalChange(v: string) : void {
  console.log('onResetCalChange')
}

function onSingleConfirm(v: string) : void {
  console.log('onSingleConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## Shortcuts, span limits, and array binding

`v-model` accepts both comma-separated strings and `string[]`; pair `shortcuts`, `max-days`, `disabled-dates`, and `day-formatter` for booking flows:

```vue
<template>
  <ms-button @click="open = true">Select Stay Dates</ms-button>
  <ms-calendar
    v-model:visible="open"
    v-model="rangeVal"
    type="range"
    title="Check-in & Check-out"
    :max-days="14"
    show-clear
    :shortcuts="shortcuts"
    :disabled-dates="['2026-05-03']"
    :day-formatter="formatDay"
    @overlimit="onOverlimit"
    @disabled-range="onDisabledRange"
  />
</template>

<script setup lang="ts">
const open = ref(false)
const rangeVal = ref<string[]>(['2026-05-01', '2026-05-02'])

const shortcuts = [
  { label: 'Holiday Break', value: ['2026-05-01', '2026-05-02'] },
  { label: '3 Nights', value: ['2026-05-05', '2026-05-08'] },
]

function formatDay(dateKey: string): { prefix?: string; suffix?: string } | null {
  if (dateKey == '2026-05-01') return { prefix: 'Peak', suffix: '$99' }
  return null
}

function onOverlimit(days: number): void {
  uni.showToast({ title: 'Max ' + days + ' days allowed', icon: 'none' })
}

function onDisabledRange(): void {
  uni.showToast({ title: 'Range crosses unavailable dates', icon: 'none' })
}
</script>
```

::: details Cross-platform tips and gotchas
- On App targets, continuous scroll uses native `<list-view>` with `<sticky-header>` month titles and view recycling; Web and Mini Program render inside `<scroll-view>`.
- Range selection checks `disabled-dates` in `O(1)` per day and blocks ranges crossing blocked dates by emitting `disabled-range`.
- Without explicit bounds, `switchMode="month"` spans 100 years back and 20 years forward, while continuous scroll defaults to ±6 months (capped by `maxMonths`).
- Binding `string[]` preserves array output in `change` and `confirm`, whereas binding a comma-separated string emits a string.
- Seven equal flex columns avoid `14.28%` rounding seams across range highlights; inside `ms-form`, `disabled` and `readonly` states are inherited automatically.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| type | `'single' \| 'multiple' \| 'range'` | `'single'` | Selection mode: single date, multiple dates, or date range |
| modelValue / value | `string \| string[]` | `''` | Bound selection as comma-separated string or `string[]` (output matches input type) |
| minDate | `string` | `''` | Earliest selectable date (`YYYY-MM-DD`) |
| maxDate | `string` | `''` | Latest selectable date (`YYYY-MM-DD`) |
| maxMonths | `number` | `36` | Max rendered months in continuous scroll mode (capped at `120`) |
| firstDayOfWeek | `number` | `0` | First weekday column: `0` (Sun) through `6` (Sat) |
| disabledDates | `string[]` | `[]` | Disabled dates (`YYYY-MM-DD`) |
| marks | `Record<string, any>[]` | `[]` | Static date badges `{ date, prefix?, suffix?, text? }` |
| dayFormatter | `((dateKey: string, day: number) => { prefix?: string, suffix?: string } \| null) \| null` | `null` | Dynamic formatter returning top `prefix` and bottom `suffix` labels |
| switchMode | `'none' \| 'month'` | `'none'` | `none` for continuous month scroll; `month` for single-month paging |
| title | `string` | `''` | Header title (auto-fills year-month or localized default when empty) |
| weekdays | `string[]` | `[]` | Custom 7-item weekday header (auto-localized when empty) |
| shortcuts | `{ label: string, value: string \| string[] }[]` | `[]` | Horizontal quick-select preset chips |
| readonly | `boolean` | `false` | Disables date picking and shortcuts |
| allowSameDay | `boolean` | `false` | Allows identical start and end date in `range` mode |
| showConfirm | `boolean` | `true` | Renders bottom confirm button |
| confirmText | `string` | `'(localized)'` | Confirm button label (auto-localized) |
| visible | `boolean` | `false` | Popup visibility when `usePopup` is `true` (`v-model:visible`) |
| usePopup | `boolean` | `true` | Wraps panel in a bottom popup; `false` embeds inline |
| autoClose | `boolean` | `true` | Automatically closes popup after confirm or completed pick |
| maxDays | `number` | `-1` | Max picked days in `multiple` mode or max inclusive span in `range` mode (`-1` unlimited) |
| showClear | `boolean` | `false` | Displays header clear button (works in both popup and inline modes) |
| zIndex | `number` | `0` | Popup z-index (`0` auto-allocates from layer stack) |
| haptic | `boolean` | `true` | Haptic feedback on day tap, month navigation, and limit hits |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `(value: boolean)` | Syncs popup visibility |
| update:modelValue / update:value | `(value: string \| string[])` | Syncs committed selection |
| select | `(date: string)` | Fires when an enabled day cell is tapped |
| change | `(value: string \| string[])` | Fires on confirm, or immediately upon completing pick when `showConfirm` is `false` |
| confirm | `(value: string \| string[])` | Fires when bottom confirm button is tapped |
| cancel | — | Fires on close button tap and discards unconfirmed picks |
| close | `(trigger: string)` | Reason for closing: `confirm-btn`, `close-btn`, `overlay`, `auto-close`, or `shortcut` |
| panel-change | `(month: string)` | Fires when changing visible month (`YYYY-MM`) |
| overlimit | `(maxDays: number)` | Fires when exceeding `maxDays` |
| disabled-range | `(range: string[])` | Fires when a range or shortcut spans disabled dates |
| clear | — | Fires on clear button tap or `clear()` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getValue(): string \| string[]` | Returns active selection including unconfirmed drafts |
| `confirm()` | Confirms active selection, equivalent to tapping Confirm |
| `cancel()` | Cancels and discards unconfirmed drafts |
| `prev()` | Navigates to the previous month |
| `next()` | Navigates to the next month |
| `reset()` | Discards draft picks and restores committed value |
| `clear()` | Clears current draft and emits `clear` |
| `goToday()` | Scrolls or pages to today's month (clamped within bounds) |
