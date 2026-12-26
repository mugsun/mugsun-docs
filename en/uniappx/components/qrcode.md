---
title: Qrcode
demo: pages/demo/display/qrcode
---

# Qrcode

`ms-qrcode` renders text as a QR code. It can show a logo in the center and an overlay for the expired, loading and scanned states.

Encoding and drawing are done by the component itself, with no canvas and no third-party library.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认样式 -->
  <ms-qrcode :value="demoValue" />
  <!-- 带 Logo 与操作 -->
  <ms-qrcode
    ref="qrRef"
    :value="demoValue"
    logo="/static/logo.png"
    level="H"
    copyable
    @copy="onCopyQr"
    @save="onSaveQr"
  />
  <!-- 状态遮罩与点击刷新 -->
  <ms-qrcode
    :value="liveValue"
    :status="liveStatus"
    size="sm"
    @refresh="onRefreshQr"
  />
  <ms-qrcode :value="demoValue" status="loading" size="sm" />
  <ms-qrcode :value="demoValue" status="scanned" size="sm" />
  <!-- 尺寸与无静区 -->
  <ms-qrcode :value="demoValue" size="sm" :margin="false" />
  <ms-qrcode :value="demoValue" size="lg" />
</template>

<script setup lang="ts">
const demoValue = 'https://mugsun.example/qr'

const liveStatus = ref('expired')

const liveValue = ref('https://mugsun.example/qr?v=1')

function onCopyQr(val: string) : void {
  console.log('onCopyQr')
}

function onSaveQr(payload: Record<string, any>) : void {
  console.log('onSaveQr')
}

function onRefreshQr() : void {
  console.log('onRefreshQr')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `string` | `''` | Text to encode |
| size | `string` | `'md'` | Size: sm / md / lg |
| level | `string` | `'M'` | Error correction level: L / M / Q / H |
| logo | `string` | `''` | Image URL of the center logo |
| status | `string` | `'active'` | Status: active / expired / loading / scanned |
| statusText | `string` | `''` | Text on the status overlay; empty uses the built-in text |
| margin | `boolean` | `true` | Whether to keep the blank border around the code |
