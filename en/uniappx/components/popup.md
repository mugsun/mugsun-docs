---
title: Popup
demo: pages/demo/feedback/popup
---

# Popup

An overlay container that slides in from any screen edge or appears centered.

## Placement

Use `placement` to choose `bottom`, `top`, `left`, `right`, or `center`.

```vue
<template>
  <ms-button @click="visible = true">Bottom popup</ms-button>
  <ms-popup v-model:visible="visible" placement="bottom">
    <text>Popup content</text>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Title and Close Button

Set `title` for a header title and `close-btn` for a top-right close button.

```vue
<template>
  <ms-button @click="visible = true">Titled popup</ms-button>
  <ms-popup v-model:visible="visible" title="Popup Title" close-btn>
    <text>Tap the close button or overlay to dismiss.</text>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Overlay and Corners

Control overlay dismissal with `close-on-overlay-click` and rounded corners with `round`.

```vue
<template>
  <ms-popup
    v-model:visible="visible"
    title="Locked overlay"
    close-btn
    :close-on-overlay-click="false"
    :round="false"
  >
    <text>Dismiss only via the close button.</text>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Controls visibility (`v-model:visible`) |
| placement | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` | `'bottom'` | Slide-in direction or center |
| title | `string` | `''` | Header title |
| closeBtn | `boolean` | `false` | Show top-right close button |
| round | `boolean` | `true` | Apply rounded corners |
| showOverlay | `boolean` | `true` | Render backdrop overlay |
| closeOnOverlayClick | `boolean` | `true` | Dismiss when tapping backdrop |
| zIndex | `number` | `1000` | Stacking order |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | Emitted when visibility changes |
| open | — | Emitted when opened |
| close | — | Emitted when closed |
| overlay-click | — | Emitted when backdrop is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Main content inside the popup |
