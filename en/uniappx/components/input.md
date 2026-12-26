---
title: Input
demo: pages/demo/form/input
---

# Input

Single-line text field with icons, password toggle, character counter, validation states, and imperative focus control.

## Basic Usage

Bind values with `v-model` and select `text`, `number`, `digit`, or `password`.

```vue
<template>
  <ms-input v-model="text" placeholder="Enter text" clearable />
  <ms-input v-model="phone" label="Phone" type="number" placeholder="Enter phone number" clearable />
  <ms-input v-model="password" label="Password" type="password" placeholder="Enter password" />
</template>

<script setup lang="ts">
const text = ref('')
const phone = ref('')
const password = ref('')
</script>
```

## Icons and Alignment

Use `prefix-icon`, `suffix-icon`, or `#prefix` / `#suffix` slots for affixes.

```vue
<template>
  <ms-input v-model="keyword" prefix-icon="search" placeholder="With prefix icon" clearable />
  <ms-input v-model="amount" label="Amount" align="right" type="digit" placeholder="0.00">
    <template #suffix>
      <text>USD</text>
    </template>
  </ms-input>
</template>

<script setup lang="ts">
const keyword = ref('')
const amount = ref('')
</script>
```

## Character Count and Status

Combine `maxlength` with `show-count` for live counters, and set `status` / `tips` for feedback.

```vue
<template>
  <ms-input v-model="bio" placeholder="Up to 20 chars" :maxlength="20" show-count tips="Live counter" />
  <ms-input v-model="email" status="error" tips="Enter a valid email address" />
  <ms-input model-value="Disabled input" disabled />
</template>

<script setup lang="ts">
const bio = ref('')
const email = ref('')
</script>
```

## Focus and Confirm Key

Use `focus`, `confirm-type`, or call `focus()`, `blur()`, and `clear()` on the component `ref`.

```vue
<template>
  <ms-input
    ref="inputRef"
    v-model="value"
    placeholder="Enter keyword"
    confirm-type="search"
    clearable
    @confirm="onConfirm"
  />
  <ms-button size="sm" @click="inputRef?.focus()">Focus</ms-button>
  <ms-button size="sm" theme="default" @click="inputRef?.clear()">Clear</ms-button>
</template>

<script setup lang="ts">
const value = ref('')
const inputRef = ref<MsInputComponentPublicInstance | null>(null)

function onConfirm(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound value (`v-model`) |
| label | `string` | `''` | Leading label text |
| placeholder | `string` | `''` | Placeholder text |
| type | `'text' \| 'number' \| 'digit' \| 'password'` | `'text'` | Input type |
| align | `'left' \| 'center' \| 'right'` | `'left'` | Text alignment |
| status | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | Validation state |
| tips | `string` | `''` | Helper or error text below field |
| prefixIcon | `string` | `''` | Prefix icon name |
| suffixIcon | `string` | `''` | Suffix icon name |
| clearable | `boolean` | `false` | Show clear button |
| disabled | `boolean` | `false` | Disable input |
| readonly | `boolean` | `false` | Make input read-only |
| maxlength | `number` | `-1` | Max character count (`-1` for unlimited) |
| showCount | `boolean` | `false` | Show counter when `maxlength >= 0` |
| bordered | `boolean` | `true` | Render outer border |
| focus | `boolean` | `false` | Edge-triggered focus control |
| confirmType | `'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'done'` | Keyboard return key (`type="text"` only) |
| cursorSpacing | `number` | `0` | Distance between cursor and keyboard (px) |
| adjustPosition | `boolean` | `true` | Push page up when keyboard opens (no-op on Web) |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Emitted on value change |
| input | `(value: string)` | Emitted on input |
| focus | `(event: UniInputFocusEvent)` | Emitted on focus |
| blur | `(event: UniInputBlurEvent)` | Emitted on blur |
| clear | — | Emitted when clear button is tapped |
| confirm | `(value: string)` | Emitted when keyboard confirm key is pressed |
| keyboardheightchange | `(event: UniInputKeyboardHeightChangeEvent)` | Emitted when keyboard height changes |

## Methods

| Method | Signature | Description |
| --- | --- | --- |
| focus | `() => void` | Focus input (ignored when disabled or readonly) |
| blur | `() => void` | Blur input |
| clear | `() => void` | Clear value and emit `clear` |

## Slots

| Slot | Description |
| --- | --- |
| label | Custom leading label |
| prefix | Custom prefix content |
| suffix | Custom suffix content |
| tips | Custom helper/error region |
