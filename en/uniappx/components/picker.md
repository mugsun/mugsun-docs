---
title: Picker
demo: pages/demo/form/picker
---

# Picker

Wheel selector supporting single-column, multi-column popup sheets, and inline wheels.

## Popup Picker

Opens from the bottom by default with the default slot as the trigger, supporting `v-model:value`.

```vue
<template>
  <ms-cell-group theme="card">
    <ms-picker
      v-model:value="cityValue"
      :options="cityOptions"
      title="Select City"
      @confirm="onConfirm"
    >
      <ms-cell title="City" :note="cityLabel" arrow :bordered="false" />
    </ms-picker>
  </ms-cell-group>
</template>

<script setup lang="ts">
const cityOptions = [
  { column: 0, label: 'Beijing', value: 'bj' },
  { column: 0, label: 'Shanghai', value: 'sh' },
  { column: 0, label: 'Guangzhou', value: 'gz' },
  { column: 0, label: 'Shenzhen', value: 'sz' },
] as Record<string, any>[]

const cityValue = ref<number[]>([1])
const cityLabel = ref('Shanghai')

function onConfirm(_indexes: number[], label: string): void {
  cityLabel.value = label
}
</script>
```

## Multi-Column Picker

Group items into columns via each item's `column` index; confirmed labels are joined with spaces.

```vue
<template>
  <ms-picker
    v-model:value="seasonValue"
    :options="seasonOptions"
    title="Select Quarter"
    @confirm="(_, label) => (seasonLabel = label)"
  >
    <ms-cell title="Quarter" :note="seasonLabel" arrow />
  </ms-picker>
</template>

<script setup lang="ts">
const seasonOptions = [
  { column: 0, label: '2025', value: '2025' },
  { column: 0, label: '2026', value: '2026' },
  { column: 1, label: 'Q1', value: 'q1' },
  { column: 1, label: 'Q2', value: 'q2' },
] as Record<string, any>[]

const seasonValue = ref<number[]>([0, 1])
const seasonLabel = ref('2025 Q2')
</script>
```

## Inline & Compact Mode

Set `:use-popup="false"` to embed the wheel inline and tune `header`, `item-height`, and `visible-item-count`.

```vue
<template>
  <ms-picker
    v-model:value="inlineValue"
    :options="cityOptions"
    :use-popup="false"
    :header="false"
    :item-height="36"
    :visible-item-count="3"
  />
</template>

<script setup lang="ts">
const cityOptions = [
  { column: 0, label: 'Beijing', value: 'bj' },
  { column: 0, label: 'Shanghai', value: 'sh' },
  { column: 0, label: 'Hangzhou', value: 'hz' },
] as Record<string, any>[]

const inlineValue = ref<number[]>([1])
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | Flat options containing `column`, `label`, and `value` |
| value | `number[]` | `[]` | Selected index per column; supports `v-model:value` |
| visible | `boolean` | `false` | Popup visibility when `usePopup` is `true`; supports `v-model:visible` |
| title | `string` | `''` | Header title; omitted when empty |
| cancelText | `string` | `'Cancel'` | Cancel button text |
| confirmText | `string` | `'Confirm'` | Confirm button text |
| header | `boolean` | `true` | Show top action bar |
| itemHeight | `number` | `44` | Row height in px |
| visibleItemCount | `number` | `5` | Number of visible rows |
| usePopup | `boolean` | `true` | Wrap inside bottom popup; `false` renders inline |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:value | `(indexes: number[])` | Emitted on confirm for `v-model:value` |
| update:visible | `(value: boolean)` | Popup visibility changed for `v-model:visible` |
| change | `(indexes: number[], label: string)` | Emitted while scrolling columns |
| pick | `(column: number, index: number)` | Emitted when a specific column changes |
| confirm | `(indexes: number[], label: string)` | Emitted when confirmed |
| cancel | — | Emitted when cancelled and rolled back |
| close | — | Emitted when popup closes |

## Slots

| Slot | Description |
| --- | --- |
| default | Trigger element that opens the popup when `usePopup` is `true` |

## Methods

Invoke via component `ref` (see [Calling component methods](/en/uniappx/#methods)).

| Method | Description |
| --- | --- |
| `open()` | Open bottom picker popup |
| `close()` | Close popup |
| `confirm()` | Confirm current selection and emit `confirm` |
| `cancel()` | Cancel and reset draft back to `value` |
| `getLabel(): string` | Return currently selected joined label |
