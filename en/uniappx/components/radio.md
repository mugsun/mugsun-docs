---
title: Radio
demo: pages/demo/form/radio
---

# Radio

Single choice from a mutually exclusive group, typically paired with `ms-radio-group`.

## Basic Usage

Bind the selected value on `ms-radio-group` using `v-model`.

```vue
<template>
  <ms-radio-group v-model="selected">
    <ms-radio value="a" label="Option A" block />
    <ms-radio value="b" label="Option B" content="Supporting description" block />
    <ms-radio value="c" label="Option C" block />
  </ms-radio-group>
</template>

<script setup lang="ts">
const selected = ref('a')
</script>
```

## Horizontal and Uncheckable

Enable `horizontal` for inline layout and `allow-uncheck` to deselect on repeat tap.

```vue
<template>
  <ms-radio-group v-model="pay" horizontal allow-uncheck>
    <ms-radio value="wechat" label="WeChat" />
    <ms-radio value="alipay" label="Alipay" />
    <ms-radio value="card" label="Card" />
  </ms-radio-group>
</template>

<script setup lang="ts">
const pay = ref('wechat')
</script>
```

## Icon Shapes and Right Placement

Choose `circle`, `dot`, or `line` via `icon`, and move the indicator right with `placement="right"`.

```vue
<template>
  <ms-radio-group v-model="style">
    <ms-radio value="circle" label="Circle" icon="circle" placement="right" block />
    <ms-radio value="dot" label="Dot" icon="dot" placement="right" block />
    <ms-radio value="line" label="Line" icon="line" placement="right" block />
  </ms-radio-group>
</template>

<script setup lang="ts">
const style = ref('circle')
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | Standalone checked state (`v-model`) |
| value | `string` | `''` | Option value inside `ms-radio-group` |
| label | `string` | `''` | Primary label text |
| content | `string` | `''` | Secondary description text |
| contentDisabled | `boolean` | `false` | Ignore taps on label area (icon only) |
| disabled | `boolean` | `false` | Disable option |
| icon | `'circle' \| 'dot' \| 'line'` | `'circle'` | Indicator shape |
| placement | `'left' \| 'right'` | `'left'` | Indicator placement |
| block | `boolean` | `false` | Render full-width row |
| allowUncheck | `boolean` | `false` | Allow unchecking when tapped again |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | Emitted on standalone state change |
| change | `(value: boolean)` | Emitted when checked state changes |
