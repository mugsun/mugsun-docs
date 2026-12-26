---
title: Input
demo: pages/demo/form/input
---

# Input

Single-line text input engineered for native mobile ergonomics—focus-scoped clear buttons, blur-only `trim`, password eye toggles with iOS 26 mask protection, and automatic borderless card-form styling.

## Basic usage and input types

Bind with `v-model` across six native input types plus `variant="filled"`. Add `trim` to strip accidental whitespace on blur without interrupting typing:

```vue
<template>
  <ms-input v-model="text" placeholder="Enter text" clearable trim />
  <ms-input v-model="phone" label="Phone" type="tel" placeholder="Enter phone number" clearable />
  <ms-input v-model="password" label="Password" type="password" placeholder="Enter password" />
  <ms-input v-model="search" variant="filled" prefix-icon="search-line" placeholder="Filled style" clearable />
</template>

<script setup lang="ts">
const text = ref('')
const phone = ref('')
const password = ref('')
const search = ref('')
</script>
```

## Affixes, alignment, and clear trigger

Add icons or units through `prefix-icon`, `suffix-icon`, or `#prefix` / `#suffix` slots. `clear-trigger` defaults to `'focus'` to keep dense forms clean, or set `'always'` to keep it visible whenever non-empty:

```vue
<template>
  <ms-input
    v-model="amount"
    label="Amount"
    align="right"
    type="digit"
    inputmode="decimal"
    placeholder="0.00"
    clearable
    clear-trigger="always"
  >
    <template #suffix>
      <text>USD</text>
    </template>
  </ms-input>
</template>

<script setup lang="ts">
const amount = ref('')
</script>
```

## Counter, status, and imperative focus

Pair `maxlength` with `show-count` for live character limits, highlight errors via `status` and `tips`, and drive focus or clearing through a template `ref`:

```vue
<template>
  <ms-input v-model="bio" placeholder="Up to 20 chars" :maxlength="20" show-count tips="Character counter" />
  <ms-input v-model="email" status="error" tips="Enter a valid email address" />
  <ms-input
    ref="inputRef"
    v-model="keyword"
    placeholder="Enter keyword"
    confirm-type="search"
    clearable
    @confirm="onConfirm"
  />
  <ms-button size="sm" @click="inputRef?.focus()">Focus</ms-button>
  <ms-button size="sm" theme="default" @click="inputRef?.clear()">Clear</ms-button>
</template>

<script setup lang="ts">
const bio = ref('')
const email = ref('')
const keyword = ref('')
const inputRef = ref<MsInputComponentPublicInstance | null>(null)

function onConfirm(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}
</script>
```

::: details Cross-platform tips and gotchas
- On iOS 26 Vapor, blurred secure text fields omit pre-filled bullets; `ms-input` overlays a seamless bullet mask while unfocused and hands back to native input immediately on focus.
- `clear-trigger="focus"` keeps clear icons hidden until active; tapping Clear preserves focus so users can keep typing immediately.
- `trim` strips leading/trailing whitespace only on blur and re-notifies form validation, never eating spaces while typing.
- `cursor-spacing` defaults to `16` px so native keyboards leave breathing room under the cursor; `adjust-position` has no effect on Web.
- Inside a card-grouped `ms-form-item`, `ms-input` automatically hides its outer border and inherits form `disabled` / `readonly`.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound value (`v-model`) |
| label | `string` | `''` | Leading label text |
| placeholder | `string` | `''` | Placeholder text |
| type | `'text' \| 'number' \| 'digit' \| 'password' \| 'tel' \| 'idcard'` | `'text'` | Input type |
| password | `boolean` | `false` | Masks input like `type="password"` |
| variant | `'outline' \| 'filled'` | `'outline'` | Visual variant: bordered or light filled |
| align | `'left' \| 'center' \| 'right'` | `'left'` | Text alignment |
| status | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | Validation state (inherits from `ms-form-item` when default) |
| tips | `string` | `''` | Helper or error text below the field |
| prefixIcon | `string` | `''` | Leading icon name |
| suffixIcon | `string` | `''` | Trailing icon name (shown when clear and password icons are hidden) |
| clearable | `boolean` | `false` | Enables the clear button |
| clearTrigger | `'focus' \| 'always'` | `'focus'` | When the clear button shows: while focused or whenever non-empty |
| disabled | `boolean` | `false` | Disables editing |
| readonly | `boolean` | `false` | Renders static text without opening the keyboard |
| maxlength | `number` | `-1` | Max characters (`-1` for unlimited) |
| showCount | `boolean` | `false` | Displays character counter (requires `maxlength >= 0`) |
| bordered | `boolean` | `true` | Shows outer frame |
| focus | `boolean` | `false` | Edge-triggered focus control |
| confirmType | `'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'done'` | Keyboard confirm button label (`type="text"` or password) |
| inputmode | `'none' \| 'text' \| 'decimal' \| 'numeric' \| 'tel' \| 'search' \| 'email' \| 'url' \| ''` | `''` | Virtual keyboard hint |
| cursorSpacing | `number` | `16` | Distance between cursor and keyboard (px) |
| adjustPosition | `boolean` | `true` | Push page upward when keyboard opens (no-op on Web) |
| confirmHold | `boolean` | `false` | Keep keyboard open on confirm press |
| holdKeyboard | `boolean` | `false` | Keep keyboard open when tapping outside |
| cursor | `number` | `-1` | Initial cursor offset on focus (`< 0` disabled) |
| selectionStart / selectionEnd | `number` | `-1` | Selection range applied on focus |
| cursorColor | `string` | `''` | Native caret color override |
| trim | `boolean` | `false` | Trims leading/trailing whitespace on blur |
| haptic | `boolean` | `true` | Light haptic feedback on clear and password toggle |
| customClass | `string` | `''` | Extra CSS class on root |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Emitted when the value changes |
| input | `(value: string)` | Emitted on each keystroke |
| focus | `(event: UniInputFocusEvent)` | Emitted on focus |
| blur | `(event: UniInputBlurEvent)` | Emitted on blur |
| clear | — | Emitted when the clear button is tapped |
| confirm | `(value: string)` | Emitted when the keyboard confirm key is pressed |
| click | — | Emitted when the box is tapped (ignored if disabled) |
| click-prefix | — | Emitted when the prefix icon is tapped |
| click-suffix | — | Emitted when the suffix icon is tapped |
| keyboardheightchange | `(event: UniInputKeyboardHeightChangeEvent)` | Emitted when soft keyboard height changes |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Signature | Description |
| --- | --- | --- |
| focus | `() => void` | Focuses the field (ignored when disabled or read-only) |
| blur | `() => void` | Blurs the field and dismisses the native soft keyboard |
| clear | `() => void` | Clears the field, emits `clear`, and keeps focus for immediate re-entry |

## Slots

| Slot | Description |
| --- | --- |
| label | Custom leading label |
| prefix | Custom leading affix |
| suffix | Custom trailing affix |
| tips | Custom bottom helper/error region |
