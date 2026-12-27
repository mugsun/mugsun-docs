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

## 使用要点

- 倒计时基于绝对截止时间戳计算，切后台查看短信后返回，剩余秒数依然准确不漂移。
- 异步发码建议设 `:auto-start="false"` 并绑定 `:loading`，接口成功后再调 `start()`。
- 自动继承外层 `<ms-form>` 的禁用与只读态，Web 与小程序端启用等宽数字避免抖宽。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| seconds | `number` | `60` | 倒计时总秒数（`<= 0` 时回退 `60` 秒） |
| startText | `string` | `'获取验证码'` | 首次发送前的初始文案（随语言自动本地化） |
| countdownText | `string` | `'{s}s 后重发'` | 倒计时文案模板，`{s}` 替换为剩余秒数（随语言自动本地化） |
| retryText | `string` | `'重新获取'` | 倒计时归零后的重新发送文案（随语言自动本地化） |
| loading | `boolean` | `false` | 异步发送加载态，为 `true` 时锁定点击并显示加载图标 |
| autoStart | `boolean` | `true` | 点击后是否自动开始倒计时；异步发码请设 `false` 并在接口成功后调用 `start()` |
| variant | `'text' \| 'outline' \| 'filled'` | `'outline'` | 外观形态：纯文字 `text`、浅底描边 `outline`、主色实心 `filled` |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 尺寸阶梯（未传时继承 `<ms-config-provider>`） |
| disabled | `boolean` | `false` | 是否禁用（同时自动联动外层 `<ms-form>` 禁用与只读态） |
| haptic | `boolean` | `true` | 点击触发发送时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| send | — | 非禁用、非加载且未倒计时状态下点击时触发，用于发起发码请求 |
| change | `remaining: number` | 倒计时启动、每秒变化及归零时触发，参数为剩余秒数 |
| finish | — | 倒计时归零结束时触发 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `start(customSeconds?: number): void` | 手动启动倒计时；传入正数可覆盖本次秒数，否则使用 `seconds` 属性 |
| `reset(): void` | 立即停止倒计时并恢复为初始未发送状态 |
