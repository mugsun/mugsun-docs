---
title: Color Picker 颜色选择
demo: pages/demo/form/color-picker
---

# Color Picker 颜色选择

`ms-color-picker` 是颜色选择器，提供预设色板、分段色相条，以及饱和度、明度和透明度滑块。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `'#0579ff'` | 当前颜色，可传 hex、rgb 或 rgba 格式 |
| type | `string` | `'multiple'` | base 仅色板；multiple 色板 + 滑块 |
| format | `string` | `'hex'` | 输出格式：hex / rgb / hsl；带透明度时 hex 会改用 rgba 输出 |
| enableAlpha | `boolean` | `false` | 是否显示透明度滑块 |
| swatchColors | `string[]` | `[]` | 预设颜色，留空使用内置的 12 种 |
| columns | `number` | `8` | 色板每行格数 |
| showPreview | `boolean` | `true` | 是否显示预览块与色值 |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `value: string` | 颜色变化时触发，用于 `v-model` |
| change | `value: string` | 颜色变化时触发，`value` 按 `format` 指定的格式输出 |
| pick | `value: string` | 点击预设色板中的颜色时触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getHex(): string` | 返回当前颜色的 hex 值 |
| `getRgba(): string` | 返回当前颜色的 `rgba()` 字符串 |
| `getAlpha(): number` | 返回当前透明度，范围 0–1 |
