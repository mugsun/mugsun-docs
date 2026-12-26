---
title: Textarea
demo: pages/demo/form/textarea
---

# Textarea

Multi-line text input supporting auto-height, live character counting, and validation states.

## Basic Usage

Bind values with `v-model` and enable counters via `maxlength` and `indicator`.

```vue
<template>
  <ms-textarea v-model="feedback" placeholder="Enter feedback" />
  <ms-textarea
    v-model="bio"
    label="Bio"
    placeholder="Up to 100 chars"
    :maxlength="100"
    indicator
  />
</template>

<script setup lang="ts">
const feedback = ref('')
const bio = ref('')
</script>
```

## Auto Height

Enable `auto-height` to grow with content and cap growth using `max-height`.

```vue
<template>
  <ms-textarea
    v-model="content"
    placeholder="Expands as you type"
    auto-height
    :max-height="180"
  />
</template>

<script setup lang="ts">
const content = ref('')
</script>
```

## Status and Disabled

Display validation messages with `status` and `tips`, or lock editing with `disabled`.

```vue
<template>
  <ms-textarea v-model="note" status="error" tips="Enter at least 10 characters" />
  <ms-textarea model-value="Disabled read-only text" disabled />
</template>

<script setup lang="ts">
const note = ref('')
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Bound value (`v-model`) |
| label | `string` | `''` | Top label text |
| placeholder | `string` | `''` | Placeholder text |
| status | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | Validation state |
| tips | `string` | `''` | Helper or error text |
| disabled | `boolean` | `false` | Disable editing |
| readonly | `boolean` | `false` | Make field read-only |
| maxlength | `number` | `-1` | Max character count (`-1` for unlimited) |
| indicator | `boolean` | `false` | Show character counter |
| autoHeight | `boolean` | `false` | Grow height with content |
| maxHeight | `number` | `0` | Max height when `autoHeight` is true (px, `0` unlimited) |
| height | `'sm' \| 'md' \| 'lg'` | `'md'` | Height preset |
| align | `'left' \| 'center' \| 'right'` | `'left'` | Text alignment |
| bordered | `boolean` | `true` | Render border |
| confirmType | `'return' \| 'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'return'` | Keyboard confirm key |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Emitted on value change |
| input | `(value: string)` | Emitted on input |
| focus | `(event: UniTextareaFocusEvent)` | Emitted on focus |
| blur | `(event: UniTextareaBlurEvent)` | Emitted on blur |
| confirm | `(value: string)` | Emitted when confirm key is pressed |
| linechange | `(event: UniTextareaLineChangeEvent)` | Emitted when line count changes |
