---
title: Switch
demo: pages/demo/form/switch
---

# Switch

Toggle between enabled and disabled boolean states.

## Basic Usage

Bind a boolean value with `v-model`, commonly placed in the `#note` slot of `ms-cell`.

```vue
<template>
  <ms-cell-group theme="card">
    <ms-cell title="Notifications">
      <template #note>
        <ms-switch v-model="checked" />
      </template>
    </ms-cell>
  </ms-cell-group>
</template>

<script setup lang="ts">
const checked = ref(true)
</script>
```

## Sizes

Available in `sm`, `md`, and `lg`.

```vue
<template>
  <ms-switch v-model="on" size="sm" />
  <ms-switch v-model="on" size="md" />
  <ms-switch v-model="on" size="lg" />
</template>

<script setup lang="ts">
const on = ref(true)
</script>
```

## Labels and Icons

Display `[on, off]` text via `label`, or icons via `active-icon` and `void-icon`.

```vue
<template>
  <ms-switch v-model="labelOn" :label="['ON', 'OFF']" />
  <ms-switch v-model="iconOn" active-icon="checkmark" void-icon="close" />
</template>

<script setup lang="ts">
const labelOn = ref(true)
const iconOn = ref(true)
</script>
```

## Disabled and Loading

Set `disabled` to lock toggling or `loading` to show a spinner.

```vue
<template>
  <ms-switch :model-value="true" disabled />
  <ms-switch :model-value="true" loading />
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | Checked state (`v-model`) |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Switch size |
| disabled | `boolean` | `false` | Disable interaction |
| loading | `boolean` | `false` | Show loading indicator |
| label | `string[]` | `[]` | State text pair `[on, off]` |
| activeIcon | `string` | `''` | Icon name when enabled |
| voidIcon | `string` | `''` | Icon name when disabled |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | Emitted on state change |
| change | `(value: boolean)` | Emitted when toggled by user |
