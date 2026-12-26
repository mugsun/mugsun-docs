---
title: Camera
demo: pages/demo/media/camera
---

# Camera

`ms-camera` is a controlled wrapper around the official `<camera>`, with a fixed-height viewfinder and a capture and flip toolbar. On unsupported platforms it shows a placeholder.

This is an optional plugin. Install `uni_modules/ms-camera` separately; it depends on `ms-ui`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 实时取景舞台 -->
  <ms-camera
    v-if="useDefaultCamera"
    @photo="onPhoto"
    @error="onError"
  />
  <ms-camera
    v-else
    :key="cameraMode"
    ref="cmdCamera"
    :mode="cameraMode"
    :device-position="position"
    :flash="flash"
    :height="200"
    :show-toolbar="showToolbar"
    :tip="cameraTip"
    @photo="onPhoto"
    @error="onError"
    @position-change="onPositionChange"
    @flash-change="onFlashChange"
    @scancode="onScanCode"
  >
    <template v-if="cameraMode == 'scanCode'" #overlay>
      <view>
        <view />
      </view>
    </template>
  </ms-camera>
</template>

<script setup lang="ts">
const cameraMode = ref('normal')

const cameraTip = computed((): string => {
  if (cameraMode.value == 'scanCode') {
    return '扫码模式：对准二维码或条形码自动识别'
  }
  return '真机实时取景；Web / 鸿蒙自动降级占位'
})

const flash = ref('auto')

const position = ref('back')

const showToolbar = ref(true)

const useDefaultCamera = ref(false)

function onPhoto(payload: Record<string, any>) : void {
  console.log('onPhoto')
}

function onError(payload: Record<string, any>) : void {
  console.log('onError')
}

function onPositionChange(payload: Record<string, any>) : void {
  console.log('onPositionChange')
}

function onFlashChange(payload: Record<string, any>) : void {
  console.log('onFlashChange')
}

function onScanCode(payload: Record<string, any>) : void {
  console.log('onScanCode')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| devicePosition | `string` | `'back'` | Camera facing: back / front |
| flash | `string` | `'auto'` | Flash mode: auto / on / off / torch |
| resolution | `string` | `'medium'` | Resolution: low / medium / high |
| height | `number` | `220` | Viewfinder height (px) |
| showToolbar | `boolean` | `true` | Whether to show toolbar |
| tip | `string` | `''` | Hint text below the viewfinder |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| photo | `payload: Record<string, any>` | Fires after a photo is taken; `payload.tempFilePath` is the temporary file path |
| error | `payload: Record<string, any>` | Fires when capture fails, permission is denied or the camera is unavailable; `payload.errMsg` holds the message |
| stop | `payload: Record<string, any>` | Fires when the system interrupts the camera, for example when the app goes to the background; `payload` is empty |
| position-change | `payload: Record<string, any>` | Fires when the flip button is tapped; `payload.devicePosition` is the requested facing, and you update the `devicePosition` prop yourself |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `takePhoto()` | Takes a photo; the result arrives through the `photo` or `error` event |
