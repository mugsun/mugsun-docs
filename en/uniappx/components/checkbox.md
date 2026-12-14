---
title: Checkbox
demo: pages/demo/form/checkbox
---

# Checkbox

Multi-selection control with max-count limits, indicator styles, and indeterminate state.

## Basic Usage

Bind a `string[]` array on `ms-checkbox-group`.

```vue
<template>
  <ms-checkbox-group v-model="selected">
    <ms-checkbox value="a" label="Item A" block />
    <ms-checkbox value="b" label="Item B" content="Supporting description" block />
    <ms-checkbox value="c" label="Item C" block />
  </ms-checkbox-group>
</template>

<script setup lang="ts">
const selected = ref(['a'] as string[])
</script>
```

## Horizontal and Max Limit

Enable `horizontal` for inline layout and set `max` to cap selections.

```vue
<template>
  <ms-checkbox-group v-model="roles" :max="2" horizontal>
    <ms-checkbox value="fe" label="Frontend" />
    <ms-checkbox value="be" label="Backend" />
    <ms-checkbox value="mobile" label="Mobile" />
  </ms-checkbox-group>
</template>

<script setup lang="ts">
const roles = ref(['fe'] as string[])
</script>
```

## Indicator Styles and Indeterminate

Pick `square`, `circle`, or `line` via `icon`, and pass `indeterminate` for partial select-all states.

```vue
<template>
  <ms-checkbox v-model="all" :indeterminate="partial" label="Select all" />
  <ms-checkbox v-model="agreed" icon="circle" label="Circle style" />
</template>

<script setup lang="ts">
const all = ref(false)
const partial = ref(true)
const agreed = ref(true)
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | Standalone checked state (`v-model`) |
| value | `string` | `''` | Option value inside `ms-checkbox-group` |
| label | `string` | `''` | Primary label text |
| content | `string` | `''` | Secondary description text |
| contentDisabled | `boolean` | `false` | Ignore taps on label area (icon only) |
| disabled | `boolean` | `false` | Disable option |
| indeterminate | `boolean` | `false` | Render indeterminate dash state |
| icon | `'square' \| 'circle' \| 'line'` | `'square'` | Indicator shape |
| placement | `'left' \| 'right'` | `'left'` | Indicator placement |
| block | `boolean` | `false` | Render full-width row |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | Emitted on standalone state change |
| change | `(value: boolean)` | Emitted when checked state changes |
