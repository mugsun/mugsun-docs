---
title: Toast
demo: pages/demo/feedback/toast
---

# Toast

Lightweight feedback that automatically dismisses after `duration`.

## Basic Usage

Bind visibility with `v-model:visible` and pass `message`.

```vue
<template>
  <ms-button @click="visible = true">Show toast</ms-button>
  <ms-toast v-model:visible="visible" message="Saved" />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Status and Loading

`theme` supports `success`, `warning`, `error`, and `loading`. Set `duration` to `0` to close manually.

```vue
<template>
  <ms-toast v-model:visible="ok" theme="success" message="Saved" />
  <ms-toast
    v-model:visible="loading"
    theme="loading"
    direction="vertical"
    message="Loading..."
    :duration="0"
  />
</template>

<script setup lang="ts">
const ok = ref(false)
const loading = ref(false)
</script>
```

## Icon and Placement

Customize the icon via `icon`, arrangement via `direction`, and position via `placement`.

```vue
<template>
  <ms-toast
    v-model:visible="visible"
    icon="star"
    direction="vertical"
    placement="top"
    message="Bookmarked"
    show-overlay
  />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Controls visibility (`v-model:visible`) |
| message | `string` | `''` | Toast text |
| theme | `'default' \| 'success' \| 'warning' \| 'error' \| 'loading'` | `'default'` | Visual theme |
| icon | `string` | `''` | Custom icon name (overrides theme icon) |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | Icon and text layout |
| placement | `'top' \| 'middle' \| 'bottom'` | `'middle'` | Vertical position |
| duration | `number` | `2000` | Auto-dismiss delay in ms (`0` disables auto-close) |
| showOverlay | `boolean` | `false` | Block background taps while visible |
| zIndex | `number` | `1100` | Stacking order |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | Emitted when visibility changes |
| close | — | Emitted when dismissed |
