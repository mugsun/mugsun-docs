---
title: OTP Input
demo: pages/demo/form/otp-input
---

# OTP Input

Segmented OTP and verification code input supporting paste, masking, and error states.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-otp-input />
  <!-- 受控输入与状态切换 -->
  <ms-otp-input
    ref="otpRef"
    v-model="code"
    :length="6"
    :mask="masked"
    :mask-delay="masked ? 400 : 0"
    :error="hasError"
    error-text="验证码有误，请核对后重新输入"
    :variant="variant"
    @change="onCodeChange"
    @complete="onComplete"
  />
  <!-- 尺寸阶梯、胶囊、下划线与禁用态 -->
  <ms-otp-input v-model="pillCode" :length="4" size="sm" variant="pill" />
  <ms-otp-input v-model="lineCode" :length="4" size="md" variant="underline" />
  <ms-otp-input model-value="79" :length="4" size="lg" variant="filled" readonly active-cursor />
</template>

<script setup lang="ts">
type Variant = 'box' | 'filled' | 'underline' | 'pill'

const otpRef = ref<any>(null)
const code = ref('')
const hasError = ref(false)
const lineCode = ref('5190')
const masked = ref(false)
const pillCode = ref('8042')
const variant = ref<Variant>('box')

function onCodeChange(val: string): void {
  console.log('onCodeChange', val)
}

function onComplete(val: string): void {
  console.log('onComplete', val)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- On Web, the hidden input sets `autocomplete="one-time-code"` for SMS autofill and normalizes pasted codes containing spaces.
- Pair `readonly` with `active-cursor` when driving the cells from a custom PIN keypad without raising the system keyboard.
- Automatically inherits disabled, read-only, and validation error states when placed inside `<ms-form>`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string \| null` | `null` | Bound value (`v-model`) |
| value | `string` | `''` | Legacy `:value` binding (`modelValue` takes precedence) |
| length | `number` | `6` | Number of cells (commonly `4` or `6`; clamped to `1`–`12`) |
| variant | `'box' \| 'underline' \| 'filled' \| 'pill'` | `'box'` | Visual style variant |
| shape | `'' \| 'square' \| 'round' \| 'underline'` | `''` | Legacy shape alias mapping to `box`, `pill`, or `underline` (overrides `variant` when non-empty) |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Cell height scale (`40px` / `48px` / `54px`; falls back to global config) |
| gutter | `number` | `8` | Spacing between cells in px while keeping outer edges flush |
| numeric | `boolean` | `true` | Restricts input to digits; set `false` to allow non-whitespace characters |
| mask | `boolean` | `false` | Masks entered characters as solid dots (e.g. payment PIN) |
| maskDelay | `number` | `0` | Delay in ms before masking the newly typed character (`> 0` briefly reveals it) |
| error | `boolean` | `false` | Highlights cells in danger color and plays a horizontal shake when toggled `true` |
| errorText | `string` | `''` | Error helper text displayed beneath the cells |
| autoFocus | `boolean` | `false` | Focuses and opens the keyboard automatically on mount |
| readonly | `boolean` | `false` | Omits the native `<input>` so the system keyboard never opens |
| activeCursor | `boolean` | `false` | Displays active cell highlight and blinking caret while `readonly` is `true` |
| adjustPosition | `boolean` | `true` | Automatically shifts the page upward when the keyboard opens |
| cursorSpacing | `number` | `24` | Distance between the input and soft keyboard in px |
| holdKeyboard | `boolean` | `false` | Keeps the keyboard open when tapping elsewhere on the page |
| disabled | `boolean` | `false` | Disables input (also inherits form-level disabled state) |
| haptic | `boolean` | `true` | Triggers light/medium haptics on entry, completion, and error state |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Emitted when the normalized value changes (`v-model`) |
| update:value | `(value: string)` | Syncs `v-model:value` when the value changes |
| change | `(value: string)` | Emitted on user input or programmatic `clear()` |
| complete | `(value: string)` | Emitted when the entered value reaches `length` |
| focus | — | Emitted when the input gains focus |
| blur | — | Emitted when the input loses focus |

## Methods

| Method | Description |
| --- | --- |
| `focus(): void` | Focuses the input and opens the keyboard (no-op when disabled or read-only) |
| `blur(): void` | Blurs the input and dismisses the soft keyboard |
| `clear(): void` | Clears the value and emits `update:modelValue`, `update:value`, and `change` |
