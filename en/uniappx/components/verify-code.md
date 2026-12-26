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
const asyncRef = ref<any>(null)

const sending = ref(false)

function onAsyncSend(): void {
  sending.value = true
  setTimeout(() => {
    sending.value = false
    asyncRef.value?.start()
  }, 600)
}

function onFinish(): void {
  console.log('onFinish')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Countdown tracking relies on an absolute end timestamp (`Date.now()`), keeping remaining seconds accurate after switching apps to check an SMS.
- For async SMS APIs, set `:auto-start="false"` with `:loading`, then invoke `start()` via ref once the request succeeds.
- Automatically inherits `disabled` and `readonly` states from an ancestor `<ms-form>` and uses tabular numerals on Web and Mini Program to prevent width jitter.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| seconds | `number` | `60` | Countdown duration in seconds (falls back to `60` if `<= 0`) |
| startText | `string` | `'获取验证码'` | Initial button label before the first send (auto-localized by locale) |
| countdownText | `string` | `'{s}s 后重发'` | Countdown label template replacing `{s}` with remaining seconds (auto-localized by locale) |
| retryText | `string` | `'重新获取'` | Label shown after a countdown completes (auto-localized by locale) |
| loading | `boolean` | `false` | Shows a spinner and blocks taps while an async send request is in flight |
| autoStart | `boolean` | `true` | Starts countdown immediately on tap; set `false` and call `start()` manually after async validation |
| variant | `'text' \| 'outline' \| 'filled'` | `'outline'` | Visual style: `text`, `outline`, or `filled` |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Size scale (inherits from `<ms-config-provider>` when omitted) |
| disabled | `boolean` | `false` | Disables taps (also disabled when an ancestor `<ms-form>` is disabled or readonly) |
| haptic | `boolean` | `true` | Triggers light haptic feedback on tap |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| send | — | Fires on tap when enabled, idle, and not counting down |
| change | `remaining: number` | Fires on countdown start, each second tick, and completion (`0`) |
| finish | — | Fires when the countdown reaches zero |

## Methods

| Method | Description |
| --- | --- |
| `start(customSeconds?: number): void` | Starts the countdown manually; optional positive `customSeconds` overrides `seconds` for this run |
| `reset(): void` | Stops any active countdown immediately and restores the initial unsent state |
