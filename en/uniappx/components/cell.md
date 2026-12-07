---
title: Cell
demo: pages/demo/basic/cell
---

# Cell

`ms-cell` is a list row that pairs with `ms-cell-group` for rounded cards or full-width lists, automatically clipping the last divider.

Pass `icon-theme` for settings-style colored icon tiles with zero custom CSS; set `url` to navigate on tap, or `clickable` for press feedback without an arrow.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Settings-style colored icon tiles (zero custom CSS) -->
  <ms-cell-group theme="card" title="System settings">
    <ms-cell icon="wifi" icon-theme="primary" title="Wi-Fi" note="Mugsun-5G" arrow />
    <ms-cell icon="shield-line" icon-theme="success" title="Privacy & Security" note="High" arrow />
    <ms-cell icon="time-line" icon-theme="warning" title="Screen Time" arrow />
    <ms-cell icon="notification-line" icon-theme="danger" title="Notifications" arrow />
  </ms-cell-group>

  <!-- Right slots and interactions -->
  <ms-cell-group theme="card">
    <ms-cell title="Open page" note="Button" arrow url="/pages/demo/basic/button" />
    <ms-cell title="Clear cache" note="12.4 MB" clickable @click="onClear" />
    <ms-cell title="Push notifications">
      <template #note>
        <ms-switch v-model="notifyOn" />
      </template>
    </ms-cell>
    <ms-cell title="Unread messages" arrow>
      <template #note>
        <ms-badge :count="12" />
      </template>
    </ms-cell>
  </ms-cell-group>
</template>

<script setup lang="ts">
const notifyOn = ref(true)

function onClear(): void {
  uni.showToast({ title: 'Cache cleared', icon: 'none' })
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Main title |
| description | `string` | `''` | Description below |
| note | `string` | `''` | Right-side note |
| icon | `string` | `''` | Icon name (icons.ts) |
| iconTheme | `'' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `''` | Colored rounded icon tile theme; empty renders a bare icon |
| image | `string` | `''` | Left image (preferred over icon) |
| arrow | `boolean` | `false` | Whether to show arrow |
| clickable | `boolean` | `false` | Enables press feedback (enabled automatically with `arrow` or `url`) |
| bordered | `boolean` | `true` | Whether to show bottom divider |
| required | `boolean` | `false` | Whether to show required asterisk |
| url | `string` | `''` | Tap navigation URL |
| disabled | `boolean` | `false` | Whether disabled |
| align | `'top' \| 'middle' \| 'bottom'` | `'middle'` | Vertical alignment of items in the row |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the cell is tapped; not fired while disabled |

## Slots

| Slot | Description |
| --- | --- |
| icon | Custom leading content (such as an avatar); overrides `image` and `icon` |
| note | Custom content on the right; shows `note` by default |
