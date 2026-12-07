---
title: Button
demo: pages/demo/basic/button
---

# Button

`ms-button` is a semantic button with variants, themes, sizes, loading states, icons, native form submission and WeChat mini program open capabilities.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Out-of-the-box default primary button -->
  <ms-button @click="onTap('Submit')">Submit</ms-button>

  <!-- Variants -->
  <ms-button variant="solid">Solid</ms-button>
  <ms-button variant="outline">Outline</ms-button>
  <ms-button variant="dashed">Dashed</ms-button>
  <ms-button variant="text">Text</ms-button>

  <!-- Themes and full width -->
  <ms-button theme="primary">Primary</ms-button>
  <ms-button theme="success">Success</ms-button>
  <ms-button theme="warning">Warning</ms-button>
  <ms-button theme="danger">Danger</ms-button>
  <ms-button block>Save now</ms-button>

  <!-- Icon and loading -->
  <ms-button icon="add-circle">New project</ms-button>
  <ms-button :loading="submitting" loading-text="Submitting..." @click="onSubmit">Submit</ms-button>

  <!-- WeChat mini program open-type -->
  <ms-button open-type="getPhoneNumber" @getphonenumber="onPhone">Get phone number</ms-button>
</template>

<script setup lang="ts">
const submitting = ref(false)

function onTap(label: string): void {
  console.log(label)
}

function onSubmit(): void {
  submitting.value = true
}

function onPhone(e: any): void {
  console.log(e)
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'success' \| 'warning' \| 'light'` | `'primary'` | Theme color |
| variant | `'solid' \| 'outline' \| 'dashed' \| 'text'` | `'solid'` | Variant: solid / outline / dashed / text |
| size | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Size: xs / sm / md / lg |
| shape | `'round' \| 'rectangle' \| 'square' \| 'circle'` | `'round'` | Shape: round (pill) / rectangle / square / circle |
| block | `boolean` | `false` | Whether full width |
| ghost | `boolean` | `false` | Ghost button (transparent fill, outlined) |
| disabled | `boolean` | `false` | Whether disabled |
| loading | `boolean` | `false` | Whether loading |
| loadingText | `string` | `'Loading...'` | Loading text (defaults to Chinese in source); empty string shows a centered spinner only |
| icon | `string` | `''` | Left icon name; can coexist with text |
| iconOnly | `boolean` | `false` | Icon only (square hit area) |
| formType | `'' \| 'submit' \| 'reset'` | `''` | Native form type: submit / reset; empty = normal button |
| openType | `string` | `''` | WeChat mini program open capability: share / contact / getPhoneNumber / chooseAvatar / openSetting, etc. |
| haptic | `boolean` | `true` | Short vibration on tap; takes effect in the app and mini programs |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | `e: UniPointerEvent` | Fires on tap; not fired while disabled |
| getphonenumber | `e: any` | WeChat mini program `open-type="getPhoneNumber"` callback |
| chooseavatar | `e: any` | WeChat mini program `open-type="chooseAvatar"` callback |
| contact | `e: any` | WeChat mini program `open-type="contact"` callback |
| opensetting | `e: any` | WeChat mini program `open-type="openSetting"` callback |
| error | `e: any` | Fires when a WeChat open capability fails |

## Slots

| Slot | Description |
| --- | --- |
| default | Button label |
