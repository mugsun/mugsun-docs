---
title: Privacy Modal
demo: pages/demo/kits/privacy-modal
---

# Privacy Modal

Privacy consent modal with versioned re-prompting, WeChat privacy bridge, and back guard.

This component ships in the optional `uni_modules/ms-kits` package (auto-depends on `ms-ui`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-privacy-modal ref="defaultModalRef" />
</template>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean \| null` | - | 是否显示弹窗（支持 v-model:visible） |
| modelValue | `boolean \| null` | - | 兼容默认 v-model |
| title | `string` | - | 标题 |
| appName | `string` | - | 应用名称 |
| summary | `string` | - | 正文摘要 |
| links | `any[]` | - | 可点击协议列表 |
| agreeText | `string` | - | 同意按钮文案 |
| rejectText | `string` | - | 拒绝/仅浏览按钮文案 |
| showReject | `boolean` | - | 是否显示拒绝/仅浏览按钮 |
| storageKey | `string` | - | 自动持久化已同意标记的本地存储 key（空串表示不自动持久化） |
| version | `string` | - | 协议版本号（配合 storageKey：版本变更后自动重新弹窗征得同意） |
| autoCheckOnMount | `boolean` | - | 挂载时若未同意当前版本则自动弹出 |
| autoListenMpPrivacy | `boolean` | - | 微信小程序下是否自动注册 wx.onNeedPrivacyAuthorization 监听并在点击同意/拒绝时回执 |
| zIndex | `number` | - | 弹层层级 |
| haptic | `boolean` | - | 轻触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| agree | Emitted on `agree` |
| link | Emitted on `link` |
| reject | Emitted on `reject` |
| update:modelValue | Emitted on `update:modelValue` |
| update:visible | Emitted on `update:visible` |

## Slots

| Slot | Description |
| --- | --- |
| default | Default content |

## Methods

| Method | Description |
| --- | --- |
| checkAndOpen() | Exposed instance method `checkAndOpen` |
| close() | Exposed instance method `close` |
| hasAgreedCurrentVersion() | Exposed instance method `hasAgreedCurrentVersion` |
| open() | Exposed instance method `open` |
