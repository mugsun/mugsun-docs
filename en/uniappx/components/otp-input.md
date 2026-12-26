---
title: OTP Input
demo: pages/demo/form/otp-input
---

# OTP Input

Segmented OTP and verification code input supporting paste, masking, and error states.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-otp-input />
  <!-- 受控输入与状态切换 -->
  <ms-otp-input
    ref="otpRef"
    v-model="code"
    :length="6"
    :mask="masked"
    :mask-delay="masked ? 400 : 0"
    :error="hasError"
    error-text="验证码有误，请核对后重新输入"
    :variant="variant"
    @change="onCodeChange"
    @complete="onComplete"
  />
  <!-- 尺寸阶梯、胶囊、下划线与禁用态 -->
  <ms-otp-input v-model="pillCode" :length="4" size="sm" variant="pill" />
  <ms-otp-input v-model="lineCode" :length="4" size="md" variant="underline" />
  <ms-otp-input model-value="79" :length="4" size="lg" variant="filled" readonly active-cursor />
</template>

<script setup lang="ts">
type Variant = 'box' | 'filled' | 'underline' | 'pill'

const code = ref('')

const hasError = ref(false)

const lineCode = ref('5190')

const masked = ref(false)

const pillCode = ref('8042')

const variant = ref<Variant>('box')

function onCodeChange(val: string) : void {
  console.log('onCodeChange')
}

function onComplete(val: string) : void {
  console.log('onComplete')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string \| null` | - | 绑定值（v-model） |
| value | `string` | - | 兼容旧 :value 绑定 |
| length | `number` | - | 格子位数（常用 4 或 6，自动钳位 1–12） |
| variant | `'box' \| 'underline' \| 'filled' \| 'pill'` | - | 外观形态（box / underline / filled / pill） |
| shape | `'' \| 'square' \| 'round' \| 'underline'` | - | 形态别名（兼容旧 code-input：square / round / underline） |
| size | `'sm' \| 'md' \| 'lg'` | - | 尺寸档位：sm / md（默认）/ lg |
| gutter | `number` | - | 格间距 px（默认 8，首尾格与容器边缘严格对齐） |
| numeric | `boolean` | - | 仅允许数字（默认开启，短信验证码 / PIN） |
| mask | `boolean` | - | 是否密文掩码显示（如 6 位支付密码） |
| maskDelay | `number` | - | 密文延迟 ms（>0 时末位先明文瞬显再转密文圆点） |
| error | `boolean` | - | 是否显示错误态红框并抖动 |
| errorText | `string` | - | 错误态下方提示文案 |
| autoFocus | `boolean` | - | 自动聚焦 |
| readonly | `boolean` | - | 只读态（禁止拉起系统键盘，可配合外部自定义键盘使用） |
| activeCursor | `boolean` | - | 只读态下是否显式展示聚焦高亮与闪烁光标（如支付密码面板内联） |
| adjustPosition | `boolean` | - | 键盘弹起时是否自动上推页面 |
| cursorSpacing | `number` | - | 光标与键盘的距离 px |
| holdKeyboard | `boolean` | - | 焦点时点击页面不收起键盘 |
| disabled | `boolean` | - | 禁用态 |
| haptic | `boolean` | - | 满位与输入轻触觉 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| blur | Emitted on `blur` |
| change | Emitted on `change` |
| complete | Emitted on `complete` |
| focus | Emitted on `focus` |
| update:modelValue | Emitted on `update:modelValue` |
| update:value | Emitted on `update:value` |

## Methods

| Method | Description |
| --- | --- |
| blur() | Exposed instance method `blur` |
| clear() | Exposed instance method `clear` |
| focus() | Exposed instance method `focus` |
