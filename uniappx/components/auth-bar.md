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

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| primaryText | `string` | - | 主登录按钮文案 |
| primaryIcon | `string` | - | 主登录按钮图标名 |
| primaryOpenType | `'' \| 'share' \| 'contact' \| 'getPhoneNumber' \| 'getRealtimePhoneNumber' \| 'chooseAvatar' \| 'openSetting' \| 'feedback' \| 'launchApp' \| 'agreePrivacyAuthorization'` | - | 主登录按钮微信小程序开放能力（已勾选协议时生效） |
| secondaryText | `string` | - | 次登录按钮文案（空字符串隐藏） |
| secondaryIcon | `string` | - | 次登录按钮图标名 |
| secondaryOpenType | `'' \| 'share' \| 'contact' \| 'getPhoneNumber' \| 'getRealtimePhoneNumber' \| 'chooseAvatar' \| 'openSetting' \| 'feedback' \| 'launchApp' \| 'agreePrivacyAuthorization'` | - | 次登录按钮微信小程序开放能力（已勾选协议时生效） |
| agreed | `boolean` | - | 是否已勾选协议（支持 v-model:agreed） |
| agreements | `any[] \| null` | - | 可独立点击的协议列表（优先于旧 agreementText） |
| agreementText | `string` | - | 兼容旧版单一协议文案 |
| confirmText | `string` | - | 二次确认弹窗主按钮文案 |
| loading | `boolean` | - | 整体加载态（防连点） |
| primaryLoading | `boolean` | - | 主按钮独立加载态 |
| secondaryLoading | `boolean` | - | 次按钮独立加载态 |
| disabled | `boolean` | - | 整体禁用 |
| haptic | `boolean` | - | 轻触觉反馈 |
| zIndex | `number` | - | 二次确认弹窗层级 |
| customClass | `string` | - | 外部自定义样式类 |

## 事件

| 事件 | 说明 |
| --- | --- |
| agreement | 触发 `agreement` 事件 |
| error | 触发 `error` 事件 |
| getphonenumber | 触发 `getphonenumber` 事件 |
| getrealtimephonenumber | 触发 `getrealtimephonenumber` 事件 |
| primary | 触发 `primary` 事件 |
| secondary | 触发 `secondary` 事件 |
| update:agreed | 触发 `update:agreed` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| extra | 具名插槽 `#extra` |
