---
title: Camera 相机
demo: pages/demo/media/camera
---

# Camera 相机

`ms-camera` 是对官方 `<camera>` 的受控封装，提供固定高度的取景框和拍照、翻转工具栏；在不支持的平台上显示占位区域。

这是可选插件，需要单独安装 `uni_modules/ms-camera`，并依赖 `ms-ui`。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| devicePosition | `string` | `'back'` | 摄像头朝向：back / front |
| flash | `string` | `'auto'` | 闪光灯模式：auto / on / off / torch |
| resolution | `string` | `'medium'` | 分辨率：low / medium / high |
| height | `number` | `220` | 取景框高度（px） |
| showToolbar | `boolean` | `true` | 是否显示工具条 |
| tip | `string` | `''` | 取景框下方的提示文字 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| photo | `payload: Record<string, any>` | 拍照成功时触发，`payload.tempFilePath` 是照片的临时路径 |
| error | `payload: Record<string, any>` | 拍照失败、未授权或相机不可用时触发，`payload.errMsg` 是错误信息 |
| stop | `payload: Record<string, any>` | 摄像头被系统中断时触发，例如应用进入后台；`payload` 是空对象 |
| position-change | `payload: Record<string, any>` | 点击翻转按钮时触发，`payload.devicePosition` 是要切换到的朝向，需要自行更新 `devicePosition` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `takePhoto()` | 拍一张照片，结果通过 `photo` 或 `error` 事件返回 |
