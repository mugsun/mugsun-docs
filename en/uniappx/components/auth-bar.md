---
title: Auth Bar
demo: pages/demo/kits/auth-bar
---

# Auth Bar

Login agreement gate bar supporting native WeChat Mini Program phone auth pass-through.

This component ships in the optional `uni_modules/ms-kits` package (auto-depends on `ms-ui`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-auth-bar />
  <!-- 协议点击与微信登录 -->
  <ms-auth-bar
    v-model:agreed="agreed"
    primary-open-type="getPhoneNumber"
    :primary-loading="loggingIn"
    @primary="onPrimary"
    @secondary="onSecondary"
    @agreement="onAgreement"
  />
  <!-- 单按钮与扩展登录方式 -->
  <ms-auth-bar
    primary-text="手机号快捷登录"
    secondary-text=""
    @primary="onSimplePrimary"
    @agreement="onAgreement"
  >
    <template #extra>
      <view>
        <ms-button variant="text" theme="default" size="sm" @click="onSwitchAccount">使用账号密码登录</ms-button>
      </view>
    </template>
  </ms-auth-bar>
  <!-- 禁用状态 -->
  <ms-auth-bar disabled />
</template>

<script setup lang="ts">
const agreed = ref(false)

const loggingIn = ref(false)

function onPrimary() : void {
  console.log('onPrimary')
}

function onSecondary() : void {
  console.log('onSecondary')
}

function onAgreement(item: { key: string; label: string }) : void {
  console.log('onAgreement')
}

function onSimplePrimary() : void {
  console.log('onSimplePrimary')
}

function onSwitchAccount() : void {
  console.log('onSwitchAccount')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Tapping a login button before checking the agreement shakes the checkbox row and opens a secondary "Agree and login" confirmation dialog.
- When `getPhoneNumber` or `getRealtimePhoneNumber` is configured on WeChat Mini Program, the confirmation modal forwards the native `open-type` so users authorize in a single step.
- `agreements` takes precedence over the legacy `agreement-text` prop and renders each policy as an individually tappable link.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| primaryText | `string` | `'本机号码一键登录'` | Primary login button label (auto-localized by locale) |
| primaryIcon | `string` | `''` | Leading icon name on the primary button |
| primaryOpenType | `'' \| 'share' \| 'contact' \| 'getPhoneNumber' \| 'getRealtimePhoneNumber' \| 'chooseAvatar' \| 'openSetting' \| 'feedback' \| 'launchApp' \| 'agreePrivacyAuthorization'` | `''` | WeChat Mini Program `open-type` for the primary button (active once agreed or inside the confirmation modal) |
| secondaryText | `string` | `'微信授权登录'` | Secondary login button label; pass `''` to hide (auto-localized by locale) |
| secondaryIcon | `string` | `''` | Leading icon name on the secondary button |
| secondaryOpenType | `'' \| 'share' \| 'contact' \| 'getPhoneNumber' \| 'getRealtimePhoneNumber' \| 'chooseAvatar' \| 'openSetting' \| 'feedback' \| 'launchApp' \| 'agreePrivacyAuthorization'` | `''` | WeChat Mini Program `open-type` for the secondary button (active once agreed or inside the confirmation modal) |
| agreed | `boolean` | `false` | Whether the user has checked the agreement box (supports `v-model:agreed`) |
| agreements | `AuthAgreementItem[] \| null` | `null` | Tappable policy items `{ key: string; label: string }[]`; defaults to localized User Agreement and Privacy Policy |
| agreementText | `string` | `''` | Legacy single-string agreement text (used only when `agreements` is omitted) |
| confirmText | `string` | `'同意并登录'` | Primary button label inside the secondary confirmation dialog (auto-localized by locale) |
| loading | `boolean` | `false` | Global loading state (spins primary button and disables secondary button) |
| primaryLoading | `boolean` | `false` | Primary button loading state (also disables secondary button) |
| secondaryLoading | `boolean` | `false` | Secondary button loading state (also disables primary button) |
| disabled | `boolean` | `false` | Disables all buttons and agreement controls |
| haptic | `boolean` | `true` | Triggers haptic feedback on agreement toggle, login tap, or unagreed reminder |
| zIndex | `number` | `0` | Custom `z-index` for the confirmation dialog (`0` uses the `<ms-popup>` default) |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:agreed | `(agreed: boolean)` | Fires when the agreement checkbox is toggled or accepted via the confirmation dialog |
| primary | — | Fires when the primary login action proceeds after agreement is confirmed |
| secondary | — | Fires when the secondary login action proceeds after agreement is confirmed |
| agreement | `(item: AuthAgreementItem)` | Fires when a policy link is tapped, passing `{ key, label }` |
| getphonenumber | `(e: any)` | WeChat Mini Program `open-type="getPhoneNumber"` callback (also marks `agreed` as `true`) |
| getrealtimephonenumber | `(e: any)` | WeChat Mini Program `open-type="getRealtimePhoneNumber"` callback (also marks `agreed` as `true`) |
| error | `(e: any)` | Fires when a WeChat Mini Program open-capability button reports an error |

## Slots

| Slot | Description |
| --- | --- |
| extra | Extra action area placed between the secondary button and the agreement row (e.g. password login link) |
