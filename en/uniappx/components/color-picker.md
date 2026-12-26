---
title: Color Picker
demo: pages/demo/form/color-picker
---

# Color Picker

`ms-color-picker` is a color picker with preset swatches, a stepped hue bar, and sliders for saturation, brightness and opacity.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- {{ cpLocale == 'en-US' ? 'Default (Swatches + Sliders)' : '默认选择（色板 + 滑块）' }} -->
  <ms-color-picker v-model="baseColor" @change="onBaseChange" @copy="onCopyColor" />
  <!-- 完整模式与透明度 -->
  <ms-color-picker
    ref="pickerRef"
    v-model="alphaColor"
    type="multiple"
    :enable-alpha="true"
    format="rgb"
    @change="onAlphaChange"
  />
  <!-- 自定义色板、只读预览与禁用 -->
  <ms-color-picker
    v-model="swatchColor"
    type="base"
    format="hsl"
    :swatch-colors="customSwatches"
    :columns="5"
    @pick="onPick"
  />
  <ms-color-picker
    v-model="previewOnlyColor"
    type="base"
    :show-input="false"
    @copy="onCopyColor"
  />
  <ms-color-picker v-model="disabledColor" type="base" :show-preview="false" :disabled="true" />
</template>

<script setup lang="ts">
const alphaColor = ref('rgba(0,155,58,0.6)')

const baseColor = ref('#007aff')

const customSwatches = ['#e11d48', '#ea580c', '#ca8a04', '#16a34a', '#2563eb']

const disabledColor = ref('#8c9099')

const previewOnlyColor = ref('#129f40')

const swatchColor = ref('#e11d48')

function onBaseChange(value: string) : void {
  console.log('onBaseChange')
}

function onCopyColor(value: string) : void {
  console.log('onCopyColor')
}

function onAlphaChange(value: string) : void {
  console.log('onAlphaChange')
}

function onPick(value: string) : void {
  console.log('onPick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `'#0579ff'` | Current color; accepts hex, rgb or rgba |
| type | `string` | `'multiple'` | base = swatch only; multiple = swatch + sliders |
| format | `string` | `'hex'` | Output format: hex / rgb / hsl; with opacity, hex output switches to rgba |
| enableAlpha | `boolean` | `false` | Whether to show the opacity slider |
| swatchColors | `string[]` | `[]` | Preset colors; empty uses the 12 built-in ones |
| columns | `number` | `8` | Swatch columns per row |
| showPreview | `boolean` | `true` | Whether to show the preview swatch and value |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string` | Fires when the color changes; used by `v-model` |
| change | `value: string` | Fires when the color changes; `value` uses the format set by `format` |
| pick | `value: string` | Fires when a preset swatch is tapped |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getHex(): string` | Returns the current color as hex |
| `getRgba(): string` | Returns the current color as an `rgba()` string |
| `getAlpha(): number` | Returns the current opacity, from 0 to 1 |
