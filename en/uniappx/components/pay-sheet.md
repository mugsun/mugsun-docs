---
title: Pay Sheet
demo: pages/demo/kits/pay-sheet
---

# Pay Sheet

Bottom checkout sheet with amount summary, payment channel selector, and 6-digit PIN pad.

This component ships in the optional `uni_modules/ms-kits` package (auto-depends on `ms-ui`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-pay-sheet ref="defaultPayRef" />
  <!-- 渠道选择与 6 位密码闭环 -->
  <ms-pay-sheet
    v-model:visible="payOpen"
    :amount="299"
    subject="团队版年度会员"
    @confirm="onConfirm"
  />
  <!-- 协议确认、禁用渠道与免密直付 -->
  <ms-pay-sheet
    v-model:visible="directOpen"
    :amount="39.9"
    subject="云存储空间扩容包"
    :channels="mixedChannels"
    :require-pin="false"
    agreement-text="已阅读并同意《自动续费与支付服务协议》"
    @agreement-click="onAgreementClick"
    @confirm="onConfirm"
  />
  <ms-pay-sheet
    ref="verifyPayRef"
    v-model:visible="verifyOpen"
    :amount="128"
    subject="设计资产年卡"
    :auto-close-on-pin="false"
    :error-message="verifyErr"
    :before-confirm="onVerifyBeforeConfirm"
    @confirm="onConfirm"
  />
</template>

<script setup lang="ts">
const directOpen = ref(false)

const mixedChannels: PayChannel[] = [
  { key: 'wechat', label: '微信支付', desc: '推荐 · 免密快捷扣款', icon: 'wechat-line' },
  { key: 'alipay', label: '支付宝', desc: '支持余额与花呗', icon: 'alipay-line' },
  { key: 'balance', label: '账户余额', desc: '当前余额不足，暂不可用', icon: 'wallet-3-line', disabled: true },
]

const payOpen = ref(false)

const verifyErr = ref('')

const verifyOpen = ref(false)

function onConfirm(payload: { channel: string; amount: number }) : void {
  console.log('onConfirm')
}

function onAgreementClick() : void {
  console.log('onAgreementClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | - | 是否打开收银台（支持 v-model:visible / v-model） |
| modelValue | `boolean` | - | 兼容 v-model |
| amount | `number` | - | 支付金额（元，负值自动钳位为 0） |
| currency | `string` | - | 货币符号 |
| subject | `string` | - | 订单说明（缺省为空，绝不暴露假账单文案） |
| channels | `any[] \| null` | - | 支付渠道列表 |
| requirePin | `boolean` | - | 是否需要 6 位安全密码确认步骤 |
| autoCloseOnPin | `boolean` | - | 输满 6 位密码后是否自动关闭；异步验密场景设 false，由宿主校验后调用 close() 或 clearPin() |
| loading | `boolean` | - | 提交中加载态 |
| errorMessage | `string` | - | 密码错误或支付失败提示 |
| agreementText | `string` | - | 可选协议勾选文案（非空时展示协议勾选行） |
| defaultAgreed | `boolean` | - | 协议是否默认勾选 |
| beforeConfirm | `((payload: any) => boolean \| Promise<boolean>) \| null` | - | 可选确认前异步钩子（返回 false 阻止关闭并留在当前步） |
| haptic | `boolean` | - | 轻触觉反馈 |
| zIndex | `number` | - | 弹层层级 z-index（0 使用全局弹层栈自动分配） |
| customClass | `string` | - | 外部自定义类名 |

## Events

| Event | Description |
| --- | --- |
| agreement-click | Emitted on `agreement-click` |
| close | Emitted on `close` |
| confirm | Emitted on `confirm` |
| update:modelValue | Emitted on `update:modelValue` |
| update:visible | Emitted on `update:visible` |

## Methods

| Method | Description |
| --- | --- |
| backToChannel() | Exposed instance method `backToChannel` |
| clearPin() | Exposed instance method `clearPin` |
| close() | Exposed instance method `close` |
| open() | Exposed instance method `open` |
