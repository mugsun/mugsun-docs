---
title: Picker
demo: pages/demo/form/picker
---

# Picker

Native wheel selector with string-array shorthands, multi-column disabled-item snapback, display units, and a one-line `field-label` form row trigger.

Ideal for finite option sets like cities, statuses, or billing cycles. For dates or searchable large lists, reach for [Picker Date](./picker-date) or [Picker Selected](./picker-selected).

## One-line trigger row and bottom sheet

Inside card forms, pass `field-label` to render a built-in `ms-cell` trigger automatically—no wrapper boilerplate needed:

```vue
<template>
  <ms-cell-group theme="card">
    <ms-picker
      v-model="cityValue"
      :options="cityOptions"
      field-label="City"
      title="Select City"
      placeholder="Choose"
      :bordered="false"
    />
  </ms-cell-group>
</template>

<script setup lang="ts">
const cityOptions = ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Hangzhou']
const cityValue = ref<number[]>([1])
</script>
```

## Multi-column, display units, and disabled options

Group columns with `column`, mark unavailable entries with `disabled: true` for automatic snapback, and append visual wheel suffixes via `column-units`.

```vue
<template>
  <ms-picker
    v-model="slotValue"
    :options="slotOptions"
    :column-units="[' Yr', '']"
    separator=" · "
    title="Schedule"
    @confirm="onConfirm"
  >
    <template #default="{ label }">
      <ms-cell title="Schedule" :note="label || 'Choose'" arrow />
    </template>
  </ms-picker>
</template>

<script setup lang="ts">
const slotOptions: Record<string, any>[] = [
  { column: 0, label: '2025', value: '2025' },
  { column: 0, label: '2026', value: '2026' },
  { column: 1, label: 'Q1', value: 'q1' },
  { column: 1, label: 'Q2 (Full)', value: 'q2', disabled: true },
  { column: 1, label: 'Q3', value: 'q3' },
]

const slotValue = ref<number[]>([1, 0])

function onConfirm(_indexes: number[], label: string): void {
  uni.showToast({ title: label, icon: 'none' })
}
</script>
```

## Inline wheel mode

Set `:use-popup="false"` to render an inline wheel. When `:header="false"` is also set, every scroll immediately updates `v-model`.

```vue
<template>
  <ms-picker
    v-model="inlineValue"
    :options="['Beijing', 'Shanghai', 'Hangzhou']"
    :use-popup="false"
    :header="false"
    :item-height="36"
    :visible-item-count="3"
  />
</template>

<script setup lang="ts">
const inlineValue = ref<number[]>([1])
</script>
```

::: details Cross-platform tips and gotchas
- Tapping Confirm while a wheel is still coasting defers commit until `@pickend` fires (with a 900ms safety watchdog) so stale indexes are never submitted.
- On short viewports (`height < 460px`), visible rows clamp automatically to `3` to keep the header bar on screen.
- `column-units` only decorates wheel labels visually and never pollutes `confirm`, `getLabel()`, or the default slot's `label`.
- Inside `ms-form`, `ms-picker` automatically inherits form-level `disabled` and `readonly` states.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `(string \| number \| Record<string, any>)[]` | `[]` | String/number shorthands or `{ column, label, value, disabled? }` |
| modelValue / value | `number[]` | `[]` | Selected index per column (`v-model` and `v-model:value`) |
| visible | `boolean` | `false` | Bottom sheet visibility when `usePopup` is `true` |
| title | `string` | `''` | Header title; omitted leaves Cancel and Confirm only |
| cancelText | `string` | `'取消'` | Cancel button label (auto-localized by locale) |
| confirmText | `string` | `'确定'` | Confirm button label (auto-localized by locale) |
| header | `boolean` | `true` | Displays top action bar |
| itemHeight | `number` | `44` | Height per wheel row (px) |
| visibleItemCount | `number` | `5` | Number of visible wheel rows |
| usePopup | `boolean` | `true` | Wraps wheel in a bottom popup; `false` renders inline |
| disabled | `boolean` | `false` | Blocks opening and wheel changes |
| columnUnits | `string[]` | `[]` | Visual unit suffixes per column (excluded from emitted labels) |
| separator | `string` | `' '` | Join separator for multi-column labels |
| fieldLabel | `string` | `''` | Auto-renders an `ms-cell` trigger row when no default slot is provided |
| placeholder | `string` | `'请选择'` | Placeholder for the built-in trigger row (auto-localized) |
| bordered | `boolean` | `true` | Shows bottom divider on the built-in trigger row |
| zIndex | `number` | `0` | Popup z-index (`0` auto-allocates from z-index stack) |
| haptic | `boolean` | `true` | Light haptic feedback on scroll change and confirm |
| emptyText | `string` | `'暂无选项'` | Placeholder when `options` is empty (auto-localized) |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue / update:value | `(indexes: number[])` | Syncs committed column indexes |
| update:visible | `(value: boolean)` | Syncs bottom popup visibility |
| change | `(indexes: number[], label: string)` | Fires whenever an enabled wheel item changes |
| pick | `(column: number, index: number)` | Fires on single-column wheel change |
| confirm | `(indexes: number[], label: string)` | Fires on confirm once wheel settles |
| cancel | — | Fires on cancel and reverts draft to committed value |
| close | — | Fires when popup closes |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | `{ label, value, disabled }` | Custom trigger area opening the popup when `usePopup` is `true` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the bottom sheet |
| `close()` | Closes the bottom sheet |
| `confirm()` | Confirms current selection and emits `confirm` |
| `cancel()` | Cancels and resets draft back to committed `value` |
| `getLabel(): string` | Returns joined label text of the current wheel state |
| `getValues(): string[]` | Returns selected `value` strings for each column |
