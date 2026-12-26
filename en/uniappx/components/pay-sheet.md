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
type PayChannel = {
  key: string
  label: string
  desc?: string
  icon?: string
  disabled?: boolean
}

type PayConfirmPayload = {
  channel: string
  amount: number
  pin: string
}

const defaultPayRef = ref<any>(null)
const verifyPayRef = ref<any>(null)
const payOpen = ref(false)
const directOpen = ref(false)
const verifyOpen = ref(false)
const verifyErr = ref('')

const mixedChannels: PayChannel[] = [
  { key: 'wechat', label: '微信支付', desc: '推荐 · 免密快捷扣款', icon: 'wechat-line' },
  { key: 'alipay', label: '支付宝', desc: '支持余额与花呗', icon: 'alipay-line' },
  { key: 'balance', label: '账户余额', desc: '当前余额不足，暂不可用', icon: 'wallet-3-line', disabled: true },
]

function onVerifyBeforeConfirm(payload: PayConfirmPayload): Promise<boolean> {
  verifyErr.value = ''
  return new Promise<boolean>((resolve) => {
    setTimeout(() => {
      if (payload.pin == '123456') {
        resolve(true)
      } else {
        verifyErr.value = '支付密码错误，请重试'
        verifyPayRef.value?.clearPin?.()
        resolve(false)
      }
    }, 300)
  })
}

function onConfirm(payload: PayConfirmPayload): void {
  verifyOpen.value = false
  console.log('onConfirm', payload)
}

function onAgreementClick(): void {
  console.log('onAgreementClick')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- For server-side PIN verification, combine `beforeConfirm` with `:auto-close-on-pin="false"` and call `clearPin()` on rejection or `close()` on success.
- Backdrop taps, swipe-to-close, hardware back keys, and keypad input automatically lock while `loading` or `beforeConfirm` is in flight.
- On Web, the PIN step accepts physical `0`–`9` and `Backspace` keys, and `Escape` dismisses the sheet when idle.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Controls sheet visibility (`v-model:visible`) |
| modelValue | `boolean` | `false` | Default `v-model` visibility binding |
| amount | `number` | `0` | Payable amount formatted with thousands separators and two decimals (clamped to `>= 0`) |
| currency | `string` | `'¥'` | Currency symbol displayed before the amount |
| subject | `string` | `''` | Order subject line (hidden when empty) |
| channels | `PayChannel[] \| null` | `null` | Payment channels (`null` uses built-in WeChat Pay, Alipay, and Bank Card options; items support `disabled`) |
| requirePin | `boolean` | `true` | Advances to the 6-digit PIN pad after channel confirmation; set `false` for direct checkout |
| autoCloseOnPin | `boolean` | `true` | Automatically closes after 6 digits pass verification; set `false` to close or call `clearPin()` manually |
| loading | `boolean` | `false` | Shows submission loading state and locks dismissal and keypad input |
| errorMessage | `string` | `''` | Validation or payment error message shown on both channel and PIN steps |
| agreementText | `string` | `''` | Optional service agreement checkbox label (must be checked before paying when non-empty) |
| defaultAgreed | `boolean` | `false` | Pre-checks the service agreement checkbox initially |
| beforeConfirm | `((payload: PayConfirmPayload) => boolean \| Promise<boolean>) \| null` | `null` | Sync or async pre-confirm guard; returning `false` or rejecting clears the PIN and stays open |
| haptic | `boolean` | `true` | Triggers haptic feedback on channel selection, PIN entry, failure, and confirmation |
| zIndex | `number` | `0` | Overlay `z-index` (`0` auto-allocates from the global layer stack) |
| customClass | `string` | `''` | Extra CSS class applied to the sheet container |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | Emitted when visibility changes (`v-model:visible`) |
| update:modelValue | `(visible: boolean)` | Syncs `v-model` visibility changes |
| confirm | `(payload: { channel: string; amount: number; pin: string })` | Emitted on direct checkout or after 6-digit PIN passes `beforeConfirm` (`pin` is `''` when `requirePin` is `false`) |
| close | — | Emitted when the sheet closes and resets back to the channel step |
| agreement-click | — | Emitted when the agreement text is tapped so the host can open full terms |

## Methods

| Method | Description |
| --- | --- |
| `open(): void` | Opens the checkout sheet at the channel selection step |
| `close(): void` | Closes the checkout sheet and emits `close` |
| `clearPin(): void` | Clears the 6-digit PIN buffer and resets internal submission state |
| `backToChannel(): void` | Returns from the PIN step to channel selection and clears the PIN (ignored while busy) |
