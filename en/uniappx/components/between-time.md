---
title: Between Time
demo: pages/demo/form/between-time
---

# Between Time

Start-and-end date or time range picker panel with presets and range validation.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-between-time
    v-model="baseRange"
    @confirm="onBaseConfirm"
    @cancel="onBaseCancel"
    @clear="onBaseClear"
  />
  <ms-between-time
    v-model="shortcutRange"
    start="2025-01-01"
    end="2026-12-31"
    :shortcuts="customShortcuts"
    title="选择统计周期"
    @change="onShortcutChange"
    @confirm="onShortcutConfirm"
  />
  <ms-between-time
    v-model="precisionRange"
    :mode="precisionMode"
    start="2025-01-01 00:00:00"
    end="2026-12-31 23:59:59"
    title="多级精度区间"
    @confirm="onPrecisionConfirm"
  />
</template>

<script setup lang="ts">
const baseRange = ref<string[]>(['2026-03-01', '2026-03-15'])

const customShortcuts: MsBetweenTimeShortcut[] = [
  'today',
  'week',
  'month',
  'year',
  { label: '近 7 天', days: 7 },
  { label: '近 30 天', days: 30 },
  { label: '春季活动档', range: ['2026-03-01', '2026-03-20'] },
]

const precisionMode = ref<MsBetweenTimeMode>('date')

const precisionRange = ref<string[]>(['2026-03-01', '2026-03-15'])

const shortcutRange = ref<string[]>(['2026-03-01', '2026-03-15'])

function onBaseConfirm(range: string[], detail: Record<string, any>) : void {
  console.log('onBaseConfirm')
}

function onBaseCancel() : void {
  console.log('onBaseCancel')
}

function onBaseClear() : void {
  console.log('onBaseClear')
}

function onShortcutChange(range: string[]) : void {
  console.log('onShortcutChange')
}

function onShortcutConfirm(range: string[]) : void {
  console.log('onShortcutConfirm')
}

function onPrecisionConfirm(range: string[]) : void {
  console.log('onPrecisionConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- If the chosen start is later than the end, confirming automatically swaps the pair and reports `detail.corrected = true`.
- Opening the picker refreshes the clock baseline so relative presets like `today` and `week` stay accurate across midnight.
- Set `use-popup="false"` to render the wheel panel inline, or pass `field-label` to display a single-row form field trigger.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string[]` | `[]` | Controlled `[startStr, endStr]` range tuple; empty array means unselected (supports `v-model`) |
| visible | `boolean` | `false` | Controlled popup visibility (`usePopup: true` only, supports `v-model:visible`) |
| mode | `'year' \| 'month' \| 'date' \| 'hour' \| 'minute' \| 'second'` | `'date'` | Picker granularity: `year`, `month`, `date`, `hour`, `minute`, or `second` |
| start | `string` | `''` | Minimum selectable date/time boundary string |
| end | `string` | `''` | Maximum selectable date/time boundary string |
| format | `string` | `''` | Custom display and output format template (defaults to the standard format for `mode`) |
| shortcuts | `MsBetweenTimeShortcut[]` | `['today', 'week', 'month', 'year']` | Preset shortcuts accepting `'today' \| 'week' \| 'month' \| 'quarter' \| 'year'` or `{ label, days?, range? }` objects |
| showShortcuts | `boolean` | `true` | Shows the preset shortcut pill bar at the top of the panel |
| showHeader | `boolean` | `true` | Shows the panel header bar (set `false` in inline mode to hide) |
| clearable | `boolean` | `true` | Shows the clear button when a range is selected |
| disabled | `boolean` | `false` | Disables interaction (also inherits disabled/readonly state from parent `<ms-form>`) |
| title | `string` | `'选择时间区间'` | Panel header title (auto-localized by locale) |
| cancelText | `string` | `'取消'` | Cancel button label (auto-localized by locale) |
| confirmText | `string` | `'确定'` | Confirm button label (auto-localized by locale) |
| startLabel | `string` | `'开始时间'` | Start tab/row label (auto-localized by locale) |
| endLabel | `string` | `'结束时间'` | End tab/row label (auto-localized by locale) |
| rangeSeparator | `string` | `'至'` | Separator between start and end values (auto-localized by locale) |
| clearText | `string` | `'清空'` | Clear action label (auto-localized by locale) |
| invertedNoticeText | `string` | `'开始晚于结束，确认时将自动调整起止顺序'` | Notice shown when start is after end before confirmation (auto-localized by locale) |
| correctedNoticeText | `string` | `'已自动调整起止顺序'` | Notice shown after start and end are auto-swapped (auto-localized by locale) |
| usePopup | `boolean` | `true` | Renders inside a bottom `<ms-popup>` when `true`, or mounts the panel inline when `false` |
| columnUnits | `string[]` | `[]` | Optional suffix strings per wheel column (defaults to localized year/month/day/hour/min/sec units) |
| fieldLabel | `string` | `''` | Form field label; renders as a compact form cell when non-empty and no default slot is provided |
| placeholder | `string` | `'请选择时间区间'` | Placeholder text when no range is selected (auto-localized by locale) |
| zIndex | `number` | `0` | Custom popup `z-index` (`0` uses the `<ms-popup>` default) |
| haptic | `boolean` | `true` | Triggers light haptic feedback on wheel change, tab switch, shortcut tap, clear, and confirm |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `(range: string[])` | Fires when a range is confirmed or cleared (`[]` on clear) for `v-model` |
| update:visible | `(visible: boolean)` | Fires when popup visibility changes for `v-model:visible` |
| change | `(range: string[])` | Fires live as wheel scrolling, keyboard stepping, or shortcuts update the draft range, passing normalized `[startText, endText]` |
| confirm | `(range: string[], detail: { start: string; end: string; corrected: boolean })` | Fires on confirm with the normalized range tuple and metadata (`corrected` indicates auto-swapped order) |
| cancel | — | Fires when cancelling or dismissing the popup without saving draft edits |
| clear | — | Fires when clearing the selected range via button or `clear()` |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | `{ visible, start, end, text, disabled }` | Custom trigger UI in `usePopup` mode, replacing the default card or form-row trigger |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the bottom popup and refreshes the clock baseline (`usePopup: true` and enabled only) |
| `close()` | Closes the bottom popup (`usePopup: true` only) |
| `clear()` | Clears the confirmed range and emits `update:modelValue([])` and `clear` |
| `getRange(): string[]` | Returns a shallow copy of the confirmed `[start, end]` tuple (`[]` if unset) |
