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
  <ms-button variant="solid" theme="primary" block @click="openDefault">打开默认合规弹窗</ms-button>
  <ms-privacy-modal ref="defaultModalRef" />
  <!-- 受控与版本校验 -->
  <ms-privacy-modal
    v-model:visible="visible"
    title="欢迎使用本应用"
    version="2.0"
    storage-key="ms-demo-privacy-agreed"
    @agree="onAgree"
    @reject="onReject"
    @link="onLink"
  >
    <text>我们仅在您主动使用对应功能时申请必要权限。</text>
  </ms-privacy-modal>
</template>

<script setup lang="ts">
const defaultModalRef = ref<any>(null)
const visible = ref(false)

function openDefault(): void {
  defaultModalRef.value?.open()
}

function onAgree(payload: { version: string }): void {
  console.log('onAgree', payload.version)
}

function onReject(): void {
  console.log('onReject')
}

function onLink(link: { key: string; label: string }): void {
  console.log('onLink', link.key)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 内置禁止遮罩点击、物理返回与 `Escape` 绕过，须点同意/拒绝或调用实例方法关闭。
- 微信小程序端同意按钮走原生 `agreePrivacyAuthorization`，多页回调由 LIFO 栈承接。
- 传入 `storageKey` 与 `version` 后自动持久化，协议升版时再次校验会自动重弹。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean \| null` | `null` | 是否显示弹窗，支持 `v-model:visible` |
| modelValue | `boolean \| null` | `null` | 兼容默认 `v-model`（非 `null` 时优先于 `visible`） |
| title | `string` | `'服务协议与隐私政策'` | 弹窗标题（随语言自动本地化） |
| appName | `string` | `'本应用'` | 嵌入默认摘要的应用名称（随语言自动本地化） |
| summary | `string` | `''` | 自定义正文摘要；为空时按 `appName` 生成默认合规摘要 |
| links | `PrivacyLink[]` | 默认 2 项（协议与隐私） | 可点击协议列表 `{ key, label, mpContract? }`；`mpContract: true` 在微信端直开官方隐私页 |
| agreeText | `string` | `'同意并继续'` | 同意按钮文案（随语言自动本地化） |
| rejectText | `string` | `'暂不同意（仅浏览）'` | 拒绝/仅浏览按钮文案（随语言自动本地化） |
| showReject | `boolean` | `true` | 是否展示拒绝/仅浏览按钮；设 `false` 为强制同意模式 |
| storageKey | `string` | `''` | 持久化已同意状态的本地存储键；空串表示不自动持久化 |
| version | `string` | `'1.0'` | 协议版本号，配合 `storageKey` 存储 `agreed:<version>`，升版后自动重弹 |
| autoCheckOnMount | `boolean` | `false` | 挂载及 `version`/`storageKey` 变化时未同意当前版本则自动弹出 |
| autoListenMpPrivacy | `boolean` | `true` | 微信小程序端自动监听 `wx.onNeedPrivacyAuthorization` 并在同意/拒绝时回执 |
| zIndex | `number` | `0` | 弹层层级，`0` 时由内部 `<ms-popup>` 弹层栈自动分配 |
| haptic | `boolean` | `true` | 点击按钮或协议链接时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 弹窗卡片根节点外部样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| agree | `payload: { version: string }` | 点击同意按钮后触发，携带当前生效的协议版本号 |
| reject | — | 点击拒绝/仅浏览按钮后触发 |
| link | `link: PrivacyLink` | 点击协议链接项时触发，参数为当前协议对象 |
| update:visible | `value: boolean` | 显隐状态变更时触发，用于 `v-model:visible` 同步 |
| update:modelValue | `value: boolean` | 显隐状态变更时触发，用于默认 `v-model` 同步 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 摘要下方的补充正文区域（如权限清单或第三方 SDK 说明），传入后自动启用限高滚动 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `open(): void` | 手动打开隐私弹窗 |
| `close(): void` | 手动关闭隐私弹窗 |
| `checkAndOpen(): boolean` | 校验当前版本是否已同意；未同意则自动打开并返回 `true`，已同意返回 `false` |
| `hasAgreedCurrentVersion(): boolean` | 读取 `storageKey` 判断本地是否已保存当前 `version` 的同意记录 |
