---
title: Button
demo: pages/demo/basic/button
---

# Button

Triggers an immediate action.

## Themes

```vue
<template>
  <ms-button>Primary</ms-button>
  <ms-button theme="success">Success</ms-button>
  <ms-button theme="warning">Warning</ms-button>
  <ms-button theme="danger">Danger</ms-button>
  <ms-button theme="default">Default</ms-button>
  <ms-button theme="light">Light</ms-button>
</template>
```

## Variants

```vue
<template>
  <ms-button variant="solid">Solid</ms-button>
  <ms-button variant="outline">Outline</ms-button>
  <ms-button variant="dashed">Dashed</ms-button>
  <ms-button variant="text">Text</ms-button>
</template>
```

## Size and shape

```vue
<template>
  <ms-button size="xs">XS</ms-button>
  <ms-button size="sm">SM</ms-button>
  <ms-button size="md">MD</ms-button>
  <ms-button size="lg">LG</ms-button>

  <ms-button shape="round">Pill</ms-button>
  <ms-button shape="rectangle">Rounded</ms-button>
  <ms-button shape="square">Square</ms-button>
  <ms-button shape="circle" icon="add-circle" icon-only />
</template>
```

## Icons, disabled and loading

```vue
<template>
  <ms-button icon="add-circle">New</ms-button>
  <ms-button variant="outline" icon="search">Search</ms-button>
  <ms-button disabled>Disabled</ms-button>
  <ms-button :loading="loading" loading-text="Submitting..." @click="onSubmit">Submit</ms-button>
</template>

<script setup lang="ts">
const loading = ref(false)

function onSubmit(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1200)
}
</script>
```

## Block and ghost

```vue
<template>
  <ms-button block>Submit</ms-button>
  <ms-button ghost theme="default">Ghost</ms-button>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning' \| 'light'` | `'primary'` | Theme color |
| variant | `'solid' \| 'outline' \| 'dashed' \| 'text'` | `'solid'` | Variant: solid / outline / dashed / text |
| size | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Size: xs / sm / md / lg |
| shape | `'round' \| 'rectangle' \| 'square' \| 'circle'` | `'round'` | Shape: round / rectangle / square / circle |
| block | `boolean` | `false` | Full width |
| ghost | `boolean` | `false` | Transparent fill with border |
| disabled | `boolean` | `false` | Disabled state |
| loading | `boolean` | `false` | Loading state |
| loadingText | `string` | `'Loading...'` | Loading label; empty string shows a centered spinner only |
| icon | `string` | `''` | Leading icon name |
| iconOnly | `boolean` | `false` | Icon-only square button |
| formType | `'' \| 'submit' \| 'reset'` | `''` | Native form type: submit / reset |
| openType | `string` | `''` | WeChat mini program open capability (share, contact, getPhoneNumber, chooseAvatar, openSetting, etc.) |
| haptic | `boolean` | `true` | Short vibration on tap (App and mini program) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | `e: UniPointerEvent` | Fires on tap; ignored when disabled |
| getphonenumber | `e: any` | WeChat mini program `open-type="getPhoneNumber"` callback |
| chooseavatar | `e: any` | WeChat mini program `open-type="chooseAvatar"` callback |
| contact | `e: any` | WeChat mini program `open-type="contact"` callback |
| opensetting | `e: any` | WeChat mini program `open-type="openSetting"` callback |
| error | `e: any` | WeChat open capability error callback |

## Slots

| Slot | Description |
| --- | --- |
| default | Button label |
