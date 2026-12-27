---
title: China Input
demo: pages/demo/kits/china-input
---

# China Input

Input for mainland phone numbers, 18-digit ID cards, and EV license plates with validation.

This component ships in the optional `uni_modules/ms-kits` package (auto-depends on `ms-ui`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-china-input />
  <!-- 手机号 · 身份证 · 新能源车牌 -->
  <ms-china-input v-model="phone" mode="phone" required />
  <ms-china-input v-model="idcard" mode="idcard" />
  <ms-china-input v-model="plate" mode="plate" />
  <!-- 燃油车牌、校验失败与禁用态 -->
  <ms-china-input v-model="fuelPlate" mode="plate" />
  <ms-china-input v-model="badPhone" mode="phone" validate-trigger="change" />
  <ms-china-input v-model="disabledPhone" mode="phone" disabled />
</template>

<script setup lang="ts">
const badPhone = ref('13800')

const disabledPhone = ref('13600001111')

const fuelPlate = ref('京A88888')

const idcard = ref('11010519491231002X')

const phone = ref('13800138000')

const plate = ref('京AD12345')
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Phone mode strips pasted `+86` prefixes, formats as 3-4-4 when blurred, and keeps `v-model` strictly raw digits.
- ID card mode validates real calendar dates plus the GB 11643-1999 check digit and lazily mounts a dedicated security keypad.
- Plate mode renders 7-slot standard plates and an 8th green slot for EV plates, opening a dedicated license plate keyboard on tap.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Raw sanitized value without spaces or separators (supports `v-model`) |
| mode | `'phone' \| 'idcard' \| 'plate'` | `'phone'` | Input mode: `phone` (11-digit mainland mobile), `idcard` (18-digit ID), or `plate` (7/8-char plate) |
| type | `'' \| 'phone' \| 'idcard' \| 'plate'` | `''` | Alias for `mode` matching `<input type>` conventions; takes precedence when non-empty |
| label | `string` | `''` | Top field label (auto-localized by `mode` when empty) |
| required | `boolean` | `false` | Displays a required red asterisk before the label |
| placeholder | `string` | `''` | Placeholder text (auto-localized by `mode` when empty) |
| maskable | `boolean` | `true` | Shows a privacy mask toggle (`phone >= 7` digits or `idcard >= 14` chars; unused in `plate` mode) |
| clearable | `boolean` | `true` | Shows a one-tap clear button in the header when non-empty and enabled |
| validateTrigger | `'blur' \| 'change'` | `'blur'` | Validation timing: `blur` checks after blur or full length, `change` validates live on every edit |
| error | `boolean` | `false` | Forces the error visual state externally |
| errorMessage | `string` | `''` | Custom external error message (takes priority and enables error state when non-empty) |
| openTypeGetPhone | `boolean` | `false` | Displays a native WeChat Mini Program `getPhoneNumber` quick-fill button in `phone` mode |
| getPhoneText | `string` | `'快捷填入'` | Label for the WeChat quick-fill phone button (auto-localized by locale) |
| disabled | `boolean` | `false` | Disables editing and keyboard triggers (also inherits `<ms-form>` disabled/readonly state) |
| adjustPosition | `boolean` | `true` | Automatically pushes the page up when the soft keyboard opens in `phone` mode |
| cursorSpacing | `number` | `16` | Distance in `px` between cursor and keyboard in `phone` mode |
| haptic | `boolean` | `true` | Triggers light haptic feedback when opening the custom keypad, toggling mask, or clearing |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Fires whenever the sanitized value changes for `v-model` |
| change | `(value: string)` | Fires on input change with the sanitized raw value (no spaces or separators) |
| valid | `(isValid: boolean)` | Fires alongside every value update with the latest format/checksum validation result |
| focus | — | Fires when the phone input focuses or the ID/plate keypad opens |
| blur | — | Fires when the phone input blurs or the ID/plate keypad closes |
| clear | — | Fires when the value is cleared via button tap or `clear()` |
| getphonenumber | `(event: any)` | Passes through the WeChat Mini Program native `getPhoneNumber` callback |

## Slots

| Slot | Description |
| --- | --- |
| action | Trailing header slot placed after the privacy mask toggle and clear button |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `isValid(): boolean` | Returns whether the current value passes format and national-standard checksum validation |
| `openKeyboard()` | Lazily mounts and opens the dedicated keypad in `idcard` or `plate` mode (unmasks and emits `focus`) |
| `clear()` | Clears the value, resets mask and touched state, and emits `update:modelValue('')`, `change('')`, `valid(false)`, and `clear` |
