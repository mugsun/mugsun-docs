---
title: Search
demo: pages/demo/form/search
---

# Search

Keyword search bar supporting capsule or rounded shapes, centered placeholders, trailing actions, and focus control.

## Basic Usage

Bind the keyword with `v-model` and handle `@confirm` when the search key is pressed.

```vue
<template>
  <ms-search v-model="keyword" placeholder="Search components" @confirm="onSearch" />
</template>

<script setup lang="ts">
const keyword = ref('')

function onSearch(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}
</script>
```

## Shape and Centering

Use `shape="square"` for rounded rectangles and `center` to center content when unfocused.

```vue
<template>
  <ms-search v-model="a" shape="square" placeholder="Rounded square" />
  <ms-search v-model="b" center placeholder="Centered placeholder" />
</template>

<script setup lang="ts">
const a = ref('')
const b = ref('')
</script>
```

## Action Button and Imperative Focus

Set `action` to reveal a trailing button, and call `focus()`, `blur()`, or `clear()` via component `ref`.

```vue
<template>
  <ms-search
    ref="searchRef"
    v-model="keyword"
    action="Cancel"
    placeholder="Type to search"
    @confirm="onSearch"
    @action="onCancel"
  />
</template>

<script setup lang="ts">
const keyword = ref('')
const searchRef = ref<MsSearchComponentPublicInstance | null>(null)

function onSearch(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}

function onCancel(): void {
  keyword.value = ''
  searchRef.value?.blur()
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound value (`v-model`) |
| placeholder | `string` | `'Search'` | Placeholder text |
| shape | `'round' \| 'square'` | `'round'` | Outer corner style |
| action | `string` | `''` | Trailing action text (hidden when empty) |
| center | `boolean` | `false` | Center content when unfocused |
| clearable | `boolean` | `true` | Show clear icon |
| disabled | `boolean` | `false` | Disable input |
| readonly | `boolean` | `false` | Make input read-only |
| maxlength | `number` | `-1` | Max character count (`-1` for unlimited) |
| leftIcon | `string` | `'search'` | Leading icon name |
| confirmType | `'return' \| 'search' \| 'send' \| 'next' \| 'go' \| 'done'` | `'search'` | Keyboard confirm key |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Emitted on value change |
| input | `(value: string)` | Emitted on input |
| focus | `(event: UniInputFocusEvent)` | Emitted on focus |
| blur | `(event: UniInputBlurEvent)` | Emitted on blur |
| clear | — | Emitted when clear icon is tapped |
| confirm | `(value: string)` | Emitted when keyboard confirm key is pressed |
| action | `(value: string)` | Emitted when trailing action is tapped |

## Methods

| Method | Signature | Description |
| --- | --- | --- |
| focus | `() => void` | Focus search bar (ignored when disabled or readonly) |
| blur | `() => void` | Blur search bar |
| clear | `() => void` | Clear value and emit `clear` |
