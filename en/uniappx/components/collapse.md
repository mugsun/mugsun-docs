---
title: Collapse
demo: pages/demo/display/collapse
---

# Collapse

Expandable content sections supporting multi-open panels, accordion mode, and card styling.

## Basic & Accordion

Pass panel definitions via `items` and bind expanded indexes with `v-model:value`; enable `accordion` to allow only one open panel at a time.

```vue
<template>
  <ms-collapse v-model:value="expanded" :items="items" />
  <ms-collapse v-model:value="single" :items="items" accordion />
</template>

<script setup lang="ts">
const expanded = ref<number[]>([0])
const single = ref<number[]>([0])

const items = [
  { label: 'Panel One', content: 'Content expands naturally while collapsed panels keep only headers.' },
  { label: 'Panel Two', content: 'Supports multi-open expansion or single-open accordion mode.' },
] as Record<string, any>[]
</script>
```

## Icons, Notes & Card Theme

Add `icon` or trailing `note` per item, switch to `theme="card"` for separated rounded cards, or hide arrows via `:expand-icon="false"`.

```vue
<template>
  <ms-collapse v-model:value="cardVal" :items="cardItems" theme="card" />
</template>

<script setup lang="ts">
const cardVal = ref<number[]>([0])

const cardItems = [
  { label: 'FAQ', icon: 'information-line', note: 'Required', content: 'Card theme renders separated bordered panels.' },
  { label: 'Guide', note: 'Details', content: 'Use default-expand-all to open all panels initially.' },
  { label: 'Disabled', content: 'Cannot be toggled', disabled: true },
] as Record<string, any>[]
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | Panel items supporting `label`, `content`, `note`, `icon`, `disabled` |
| value | `number[]` | `[]` | Controlled array of expanded indexes (`v-model:value`) |
| accordion | `boolean` | `false` | Keep at most one panel open |
| theme | `'default' \| 'card'` | `'default'` | Visual style: full-width or card |
| expandIcon | `boolean` | `true` | Show trailing expand arrow |
| disabled | `boolean` | `false` | Disable all panels |
| defaultExpandAll | `boolean` | `false` | Expand all panels initially when `value` is empty |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:value | `(values: number[])` | Emitted on toggle for `v-model:value` |
| change | `(values: number[])` | Emitted when expanded panels change |
| click | `(index: number)` | Emitted when a non-disabled header is tapped |

## Methods

Invoke via component `ref` (see [Calling component methods](/en/uniappx/#methods)).

| Method | Description |
| --- | --- |
| `getExpanded(): number[]` | Return currently expanded panel indexes |
