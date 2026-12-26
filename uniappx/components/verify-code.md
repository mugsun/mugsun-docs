---
title: Verify Code 获取验证码
demo: pages/demo/form/verify-code
---

# Verify Code 获取验证码

内置倒计时与发送节流的验证码按钮，支持自定义文案与重启。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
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

## 事件

| 事件 | 说明 |
| --- | --- |
| change | 触发 `change` 事件 |
| finish | 触发 `finish` 事件 |
| send | 触发 `send` 事件 |

## 方法

| 方法 | 说明 |
| --- | --- |
| reset() | 实例方法 `reset` |
| start() | 实例方法 `start` |
