---
title: Snackbar
demo: pages/demo/feedback/snackbar
---

# Snackbar

A floating top or bottom notification bar with semantic themes, icons, and optional actions.

## Basic Usage

Bind visibility with `v-model:visible` and provide `content`.

```vue
<template>
  <ms-button @click="visible = true">Show snackbar</ms-button>
  <ms-snackbar v-model:visible="visible" content="Message notification" />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Semantic Themes

Use `theme` to switch between `info`, `success`, `warning`, and `error`.

```vue
<template>
  <ms-snackbar v-model:visible="ok" theme="success" content="Saved" />
  <ms-snackbar
    v-model:visible="err"
    theme="error"
    content="Network error, please retry"
  />
</template>

<script setup lang="ts">
const ok = ref(false)
const err = ref(false)
</script>
```

## Action Button and Full-Width Bottom

Pass `action-text` for a trailing action, `placement="bottom"` for bottom positioning, and `block` for full width.

```vue
<template>
  <ms-snackbar
    v-model:visible="visible"
    content="Version 2.0 is available"
    action-text="Update"
    placement="bottom"
    block
    :duration="0"
    @action="onUpdate"
  />
</template>

<script setup lang="ts">
const visible = ref(false)

function onUpdate(): void {
  visible.value = false
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Controls visibility (`v-model:visible`) |
| content | `string` | `''` | Message text |
| theme | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` | Semantic theme |
| showIcon | `boolean` | `true` | Show leading icon |
| icon | `string` | `''` | Custom icon name (falls back to theme icon) |
| closeBtn | `boolean` | `false` | Show trailing close button |
| actionText | `string` | `''` | Trailing action button label |
| placement | `'top' \| 'bottom'` | `'top'` | Vertical position |
| align | `'left' \| 'center'` | `'left'` | Text alignment |
| block | `boolean` | `false` | Span full screen width |
| duration | `number` | `3000` | Auto-dismiss delay in ms (`0` disables auto-close) |
| zIndex | `number` | `1200` | Stacking order |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | Emitted when visibility changes |
| action | — | Emitted when action button is tapped |
| close | — | Emitted when close button is tapped |
| duration-end | — | Emitted when auto-dismissed |
