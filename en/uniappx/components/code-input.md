---
title: Code Input
demo: pages/demo/form/code-input
---

# Code Input

`ms-code-input` is a verification-code input. Tapping any cell opens the keyboard; once every cell is filled it fires `complete` and dismisses the keyboard.

The cell skin, placeholder shape and password masking are configurable. Cells default to 44px and shrink when space is tight; set `block` to fill the row evenly.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-code-input v-model="vFill" skin="fill" />
  <ms-code-input v-model="vOutline" skin="outline" place-shape="line" />
  <ms-code-input v-model="vUnderline" skin="underline" />
  <ms-code-input v-model="vPassword" password />
  <ms-code-input v-model="vSix" :length="6" block @complete="onComplete" />
  <ms-code-input v-model="vError" error />
  <ms-code-input ref="ctrlCode" v-model="probeValue" @change="onProbeChange" @complete="onComplete" />
</template>

<script setup lang="ts">
const probeValue = ref('')

const vError = ref('9876')

const vFill = ref('34')

const vOutline = ref('12')

const vPassword = ref('678')

const vSix = ref('12345')

const vUnderline = ref('56')

function onComplete(value: string) : void {
  console.log('onComplete')
}

function onProbeChange(value: string) : void {
  console.log('onProbeChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound value (v-model) |
| length | `number` | `4` | Number of digits |
| skin | `'fill' \| 'outline'` | `'fill'` | Appearance: `fill` light gray (default) / `outline` thin border |
| placeShape | `'none' \| 'line' \| 'dot'` | `'none'` | Empty-slot placeholder: none / line / dot |
| block | `boolean` | `false` | Whether cells expand evenly to fill the row |
| password | `boolean` | `false` | Whether password input |
| disabled | `boolean` | `false` | Whether disabled |
| autoFocus | `boolean` | `false` | Whether to auto-focus |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string` | Fires when the value changes; used by `v-model` |
| change | `value: string` | Fires when the value changes |
| complete | `value: string` | Fires when every cell is filled |
| click | `value: string` | Fires when the input is tapped; `value` is what has been entered so far. Not fired while disabled |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `focus()` | Focuses the input and opens the keyboard; no effect while disabled |
| `blur()` | Removes focus and dismisses the keyboard |
| `clear()` | Clears the entered value; no effect while disabled |
