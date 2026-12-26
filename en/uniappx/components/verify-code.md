---
title: Verify Code
demo: pages/demo/form/verify-code
---

# Verify Code

Verification code trigger button with built-in countdown, throttling, and custom text.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-verify-code />
  <!-- 异步发送与三种外观 -->
  <ms-verify-code
    ref="asyncRef"
    :seconds="10"
    :auto-start="false"
    :loading="sending"
    variant="filled"
    @send="onAsyncSend"
    @finish="onFinish"
  />
  <ms-verify-code :seconds="15" variant="outline" />
  <ms-verify-code :seconds="15" variant="text" />
  <!-- 短信登录行内组合 -->
  <ms-verify-code :seconds="30" variant="text" />
  <!-- 尺寸阶梯、禁用与重置 -->
  <ms-verify-code size="sm" :seconds="20" start-text="小号获取" variant="outline" />
  <ms-verify-code size="md" :seconds="20" start-text="中号获取" variant="outline" />
  <ms-verify-code size="lg" :seconds="20" start-text="大号获取" variant="outline" />
</template>

<script setup lang="ts">
const sending = ref(false)

function onAsyncSend() : void {
  console.log('onAsyncSend')
}

function onFinish() : void {
  console.log('onFinish')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| seconds | `number` | - | 倒计时总秒数 |
| startText | `string` | - | 初始文案 |
| countdownText | `string` | - | 倒计时文案模板（{s} 会替换为剩余秒数） |
| retryText | `string` | - | 倒计时结束后的重试文案 |
| loading | `boolean` | - | 发送中异步态 |
| autoStart | `boolean` | - | 点击后是否自动立即进入倒计时（需要等接口成功再计时可设为 false 后调 ref.start()） |
| variant | `'text' \| 'outline' \| 'filled'` | - | 外观形态 |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | - | 尺寸阶梯 |
| disabled | `boolean` | - | 是否禁用 |
| haptic | `boolean` | - | 触发轻触觉 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| change | Emitted on `change` |
| finish | Emitted on `finish` |
| send | Emitted on `send` |

## Methods

| Method | Description |
| --- | --- |
| reset() | Exposed instance method `reset` |
| start() | Exposed instance method `start` |
