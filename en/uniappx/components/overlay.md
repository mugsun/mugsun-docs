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
    :blur="customBlur"
    :show-close="customShowClose"
    :close-position="customClosePos"
    :full-screen="customFullScreen"
    @close="onOverlayClose"
  >
    <view>
      <text>{{ customTitle }}</text>
      <text>{{ customText }}</text>
      <view v-if="!customShowClose">
        <ms-button size="sm" theme="primary" block @click="closeCustom">知道了</ms-button>
      </view>
    </view>
  </ms-overlay>
</template>

<script setup lang="ts">
type ClosePos = 'bottom' | 'top-right'

type Dim = 'light' | 'normal' | 'heavy'

const customBlur = ref(false)

const customClosable = ref(true)

const customClosePos = ref('bottom' as ClosePos)

const customDim = ref('normal' as Dim)

const customFullScreen = ref(false)

const customShowClose = ref(false)

const showBase = ref(false)

const showCustom = ref(false)

function onBaseMaskClick() : void {
  console.log('onBaseMaskClick')
}

function onOverlayClose() : void {
  console.log('onOverlayClose')
}

function closeCustom() : void {
  console.log('closeCustom')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | Visibility (`v-model` and `v-model:visible`) |
| closable | `boolean` | `true` | Dismisses on mask tap or Escape key |
| zIndex | `number` | `0` | Layer z-index (`0` auto-allocates from the global overlay stack) |
| dim | `'light' \| 'normal' \| 'heavy'` | `'normal'` | Mask darkness: light / normal / heavy |
| duration | `number` | `200` | Transition duration (ms) |
| blur | `boolean` | `false` | Enables backdrop blur on Web and Mini Program |
| lockScroll | `boolean` | `true` | Locks background page scroll while visible |
| keepAlive | `boolean` | `false` | Keeps slot subtree mounted after closing |
| showClose | `boolean` | `false` | Displays a circular quick-close button |
| closePosition | `'bottom' \| 'top-right'` | `'bottom'` | Quick-close button position |
| fullScreen | `boolean` | `true` | Covers native navigation bar from `top: 0` on Web |
| haptic | `boolean` | `true` | Light haptic feedback |
| customClass | `string` | `''` | Extra root CSS class |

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
