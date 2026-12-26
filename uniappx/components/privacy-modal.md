---
title: Privacy Modal 隐私弹窗
demo: pages/demo/kits/privacy-modal
---

# Privacy Modal 隐私弹窗

应用首次启动与协议改版隐私弹窗，支持微信隐私桥接与防返回绕过。

该组件位于可选扩展包 `uni_modules/ms-kits`（导入时自动安装 `ms-ui`）。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-privacy-modal ref="defaultModalRef" />
</template>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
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

## 事件

| 事件 | 说明 |
| --- | --- |
| agree | 触发 `agree` 事件 |
| link | 触发 `link` 事件 |
| reject | 触发 `reject` 事件 |
| update:modelValue | 触发 `update:modelValue` 事件 |
| update:visible | 触发 `update:visible` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 默认内容 |

## 方法

| 方法 | 说明 |
| --- | --- |
| checkAndOpen() | 实例方法 `checkAndOpen` |
| close() | 实例方法 `close` |
| hasAgreedCurrentVersion() | 实例方法 `hasAgreedCurrentVersion` |
| open() | 实例方法 `open` |
