---
title: Overlay
demo: pages/demo/basic/overlay
---

# Overlay

`ms-overlay` is a full-screen translucent mask and the base component for popups.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-overlay
    v-model:visible="showBase"
    @click="onBaseMaskClick"
  />
  <ms-overlay
    ref="customOverlay"
    v-model:visible="showCustom"
    :dim="customDim"
    :closable="customClosable"
    @close="onOverlayClose"
  >
    <ms-sheet margin="page" radius="lg" shadow>
      <ms-text>{{ customText }}</ms-text>
      <view>
        <ms-button size="sm" theme="primary" @click="closeCustom">关闭</ms-button>
      </view>
    </ms-sheet>
  </ms-overlay>
</template>

<script setup lang="ts">
type Dim = 'light' | 'normal' | 'heavy'

const customClosable = ref(true)

const customDim = ref('normal' as Dim)

const showBase = ref(false)

const showCustom = ref(false)

function onBaseMaskClick() : void {
  console.log('onBaseMaskClick')
}

function onOverlayClose() : void {
  console.log('onOverlayClose')
}

function closeCustom(): void {
  showCustom.value = false
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| closable | `boolean` | `true` | Whether tapping the mask closes it |
| zIndex | `number` | `1000` | z-index |
| dim | `'light' \| 'normal' \| 'heavy'` | `'normal'` | Mask darkness: light / normal / heavy |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the mask is tapped |
| close | — | Fires when the mask closes |
| open | — | Fires after the fade-in finishes |
| update:visible | `value: boolean` | Fires when the mask opens or closes; used by `v-model:visible` |

## Slots

| Slot | Description |
| --- | --- |
| default | Content centered on the mask |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the mask; requires `v-model:visible` |
| `close()` | Closes the mask; requires `v-model:visible` |
