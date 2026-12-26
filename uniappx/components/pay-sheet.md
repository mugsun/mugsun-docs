---
title: Pay Sheet 收银台
demo: pages/demo/kits/pay-sheet
---

# Pay Sheet 收银台

底部收银台面板，支持金额展示、多渠道切换与 6 位密文密码键盘。

该组件位于可选扩展包 `uni_modules/ms-kits`（导入时自动安装 `ms-ui`）。

## 基础用法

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

## 使用要点

- 异步验密搭配 `beforeConfirm` 与 `auto-close-on-pin="false"`，失败调 `clearPin()`。
- 提交或验密期间自动锁定遮罩、下滑、返回键与按键输入，防止重复扣款。
- Web 端密码步支持物理键 `0`–`9` 与 `Backspace` 输入，按 `Escape` 关闭。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否打开收银台（支持 `v-model:visible`） |
| modelValue | `boolean` | `false` | 兼容默认 `v-model` |
| amount | `number` | `0` | 支付金额（元，按千分位两位小数展示，负值自动钳位为 `0`） |
| currency | `string` | `'¥'` | 货币符号 |
| subject | `string` | `''` | 订单说明（为空时不显示） |
| channels | `PayChannel[] \| null` | `null` | 支付渠道列表（`null` 时使用内置微信、支付宝与银行卡三渠道，单项支持 `disabled`） |
| requirePin | `boolean` | `true` | 选择渠道后是否进入 6 位安全密码步骤；设为 `false` 时直接提交 |
| autoCloseOnPin | `boolean` | `true` | 输满 6 位密码并通过校验后是否自动关闭；异步验密场景设 `false` 后自行调用 `close()` 或 `clearPin()` |
| loading | `boolean` | `false` | 提交或验密加载态（期间锁定关闭、返回与键盘按键） |
| errorMessage | `string` | `''` | 渠道页与密码页共享的错误提示文案 |
| agreementText | `string` | `''` | 可选协议勾选文案（非空时展示协议勾选行，勾选后方可发起支付） |
| defaultAgreed | `boolean` | `false` | 协议勾选框初始是否默认勾选 |
| beforeConfirm | `((payload: PayConfirmPayload) => boolean \| Promise<boolean>) \| null` | `null` | 确认前同步或异步校验钩子；返回 `false` 或抛错时清空密码并留在当前步 |
| haptic | `boolean` | `true` | 选择渠道、按键输入、校验失败与提交成功时是否触发触觉反馈 |
| zIndex | `number` | `0` | 弹层层级 `z-index`（`0` 由全局弹层栈自动分配） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | 收银台显隐变化时同步（`v-model:visible`） |
| update:modelValue | `(visible: boolean)` | 兼容 `v-model`，显隐变化时同步 |
| confirm | `(payload: { channel: string; amount: number; pin: string })` | 免密确认或 6 位密码通过 `beforeConfirm` 后触发（免密时 `pin` 为空串） |
| close | — | 收银台关闭时触发，同时重置步骤与密码输入 |
| agreement-click | — | 点击协议文案时触发，便于打开服务协议详情 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `open(): void` | 打开收银台并重置至渠道选择步骤 |
| `close(): void` | 关闭收银台并派发 `close` 事件 |
| `clearPin(): void` | 清空已输 6 位密码并复位内部提交态（异步验密失败后调用） |
| `backToChannel(): void` | 从密码步返回渠道选择步并清空密码（加载态下忽略） |
