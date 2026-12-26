---
title: Auth Bar 登录协议栏
demo: pages/demo/kits/auth-bar
---

# Auth Bar 登录协议栏

登录协议勾选门禁栏，支持微信小程序原生手机号授权按钮透传。

该组件位于可选扩展包 `uni_modules/ms-kits`（导入时自动安装 `ms-ui`）。

## 基础用法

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

## 使用要点

- 未勾选协议点登录时，会先轻抖协议行再弹出二次「同意并登录」确认框。
- 小程序配 `getPhoneNumber` 时，二次确认主按钮会透传原生能力，无需点两次。
- 协议项优先读取 `agreements`，仅单一协议文案时可使用 `agreement-text`。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| primaryText | `string` | `'本机号码一键登录'` | 主登录按钮文案（默认文案自动本地化） |
| primaryIcon | `string` | `''` | 主登录按钮前置图标名 |
| primaryOpenType | `'' \| 'share' \| 'contact' \| 'getPhoneNumber' \| 'getRealtimePhoneNumber' \| 'chooseAvatar' \| 'openSetting' \| 'feedback' \| 'launchApp' \| 'agreePrivacyAuthorization'` | `''` | 主按钮微信小程序开放能力（已勾选协议或在二次确认框内生效） |
| secondaryText | `string` | `'微信授权登录'` | 次登录按钮文案，传空字符串 `''` 时隐藏（默认文案自动本地化） |
| secondaryIcon | `string` | `''` | 次登录按钮前置图标名 |
| secondaryOpenType | `'' \| 'share' \| 'contact' \| 'getPhoneNumber' \| 'getRealtimePhoneNumber' \| 'chooseAvatar' \| 'openSetting' \| 'feedback' \| 'launchApp' \| 'agreePrivacyAuthorization'` | `''` | 次按钮微信小程序开放能力（已勾选协议或在二次确认框内生效） |
| agreed | `boolean` | `false` | 是否已勾选协议（支持 `v-model:agreed`） |
| agreements | `AuthAgreementItem[] \| null` | `null` | 可独立点击的协议项 `{ key: string; label: string }[]`，未传时默认显示《用户协议》《隐私政策》 |
| agreementText | `string` | `''` | 兼容旧版单一协议文案（仅未传 `agreements` 时生效） |
| confirmText | `string` | `'同意并登录'` | 二次确认弹窗主按钮文案（默认文案自动本地化） |
| loading | `boolean` | `false` | 整体加载态（主按钮转圈并锁定次按钮防连点） |
| primaryLoading | `boolean` | `false` | 主按钮独立加载态（同时禁用次按钮） |
| secondaryLoading | `boolean` | `false` | 次按钮独立加载态（同时禁用主按钮） |
| disabled | `boolean` | `false` | 是否整体禁用按钮与协议勾选 |
| haptic | `boolean` | `true` | 勾选、点击登录或未勾选提醒时是否触发触觉反馈 |
| zIndex | `number` | `0` | 二次确认弹窗层级（`0` 时沿用 `<ms-popup>` 默认层级） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:agreed | `(agreed: boolean)` | 切换协议勾选或在二次确认框同意时触发，配合 `v-model:agreed` 使用 |
| primary | — | 已勾选协议（或弹窗确认）后执行主登录按钮动作时触发 |
| secondary | — | 已勾选协议（或弹窗确认）后执行次登录按钮动作时触发 |
| agreement | `(item: AuthAgreementItem)` | 点击单条协议链接时触发，返回 `{ key, label }` |
| getphonenumber | `(e: any)` | 微信小程序 `open-type="getPhoneNumber"` 回调（自动置 `agreed` 为 `true`） |
| getrealtimephonenumber | `(e: any)` | 微信小程序实时手机号验证回调（自动置 `agreed` 为 `true`） |
| error | `(e: any)` | 微信小程序原生开放能力按钮报错时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| extra | 位于次登录按钮与协议勾选行之间的扩展区（常用于放置账号密码登录等辅助入口） |
