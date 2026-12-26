---
title: Cell
demo: pages/demo/basic/cell
---

# Cell

List row for settings, details and navigation entries. Pairs with `ms-cell-group` to clip the last divider automatically.

## Basic usage

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="Account & Security" />
    <ms-cell title="Notifications" note="On" arrow />
    <ms-cell title="Version" description="Includes recent updates and fixes" note="v1.0.0" arrow />
  </ms-cell-group>
</template>
```

## Icons and images

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell icon="wifi" icon-theme="primary" title="Wi-Fi" note="Mugsun-5G" arrow />
    <ms-cell icon="shield" icon-theme="success" title="Privacy" note="High" arrow />
    <ms-cell icon="time" icon-theme="warning" title="Screen Time" arrow />
    <ms-cell icon="notifications" icon-theme="danger" title="Alerts" arrow />
  </ms-cell-group>
</template>
```

## States and alignment

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="Navigate" note="Button" arrow url="/pages/demo/basic/button" />
    <ms-cell title="Clickable row" note="No arrow" clickable @click="onTap" />
    <ms-cell title="Required" required note="Input" arrow />
    <ms-cell title="Disabled" note="Inactive" arrow disabled />
    <ms-cell align="top" title="Top align" description="Aligns note and arrow to the first line" note="top" arrow />
  </ms-cell-group>
</template>

<script setup lang="ts">
function onTap(): void {
  uni.showToast({ title: 'Tapped', icon: 'none' })
}
</script>
```

## Slots and full-width group

```vue
<template>
  <ms-cell-group theme="default" title="Full-width group" footer="Group footer text">
    <ms-cell title="Push notifications">
      <template #note>
        <ms-switch v-model="notifyOn" />
      </template>
    </ms-cell>
    <ms-cell title="Unread" arrow>
      <template #note>
        <ms-badge :count="12" />
      </template>
    </ms-cell>
  </ms-cell-group>
</template>

<script setup lang="ts">
const notifyOn = ref(true)
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Main title |
| description | `string` | `''` | Secondary description |
| note | `string` | `''` | Right-side note |
| icon | `string` | `''` | Icon name (`icons.ts`) |
| iconTheme | `'' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `''` | Colored icon tile theme; empty renders a bare icon |
| image | `string` | `''` | Leading image (overrides `icon`) |
| arrow | `boolean` | `false` | Show chevron arrow |
| clickable | `boolean` | `false` | Enable press feedback (auto-enabled with `arrow` or `url`) |
| bordered | `boolean` | `true` | Show bottom divider |
| required | `boolean` | `false` | Show required asterisk |
| url | `string` | `''` | Navigation URL on tap |
| disabled | `boolean` | `false` | Disabled state |
| align | `'top' \| 'middle' \| 'bottom'` | `'middle'` | Vertical alignment |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap; ignored when disabled |

## Slots

| Slot | Description |
| --- | --- |
| icon | Custom leading slot; overrides `image` and `icon` |
| note | Custom right-side slot; defaults to `note` |
