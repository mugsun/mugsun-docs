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

## Usage notes

- Overlay taps, hardware back presses, and Web `Escape` are blocked so users cannot bypass consent; dismissal only occurs via action buttons or `close()`.
- On WeChat Mini Program, the primary button renders `<button open-type="agreePrivacyAuthorization">` and resolves `wx.onNeedPrivacyAuthorization` through a page-safe LIFO handler stack.
- Pair `storageKey` with `version` to persist `agreed:<version>` locally and automatically re-prompt whenever the policy version changes.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean \| null` | `null` | Controls modal visibility via `v-model:visible` |
| modelValue | `boolean \| null` | `null` | Controls modal visibility via default `v-model` (takes precedence over `visible` when non-null) |
| title | `string` | `'服务协议与隐私政策'` | Dialog heading (auto-localized by locale) |
| appName | `string` | `'本应用'` | App name interpolated into the default consent summary (auto-localized by locale) |
| summary | `string` | `''` | Custom summary copy; generates a localized default summary from `appName` when empty |
| links | `PrivacyLink[]` | 2 default links (`terms`, `privacy`) | Clickable policy items `{ key, label, mpContract? }`; `mpContract: true` invokes `wx.openPrivacyContract()` on WeChat |
| agreeText | `string` | `'同意并继续'` | Primary consent button label (auto-localized by locale) |
| rejectText | `string` | `'暂不同意（仅浏览）'` | Secondary decline/browse-only button label (auto-localized by locale) |
| showReject | `boolean` | `true` | Shows the decline button; set `false` to enforce mandatory agreement |
| storageKey | `string` | `''` | Local storage key for persisting consent state (empty disables persistence) |
| version | `string` | `'1.0'` | Policy version saved as `agreed:<version>` under `storageKey`; bumping it triggers re-consent |
| autoCheckOnMount | `boolean` | `false` | Automatically checks storage on mount and whenever `version` or `storageKey` changes, opening if unagreed |
| autoListenMpPrivacy | `boolean` | `true` | Automatically registers `wx.onNeedPrivacyAuthorization` on WeChat Mini Program and resolves on agree/reject |
| zIndex | `number` | `0` | Overlay z-index (`0` delegates to the internal `<ms-popup>` stack) |
| haptic | `boolean` | `true` | Triggers light haptic feedback when tapping links or action buttons |
| customClass | `string` | `''` | Extra CSS class appended to the modal card root |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| agree | `payload: { version: string }` | Fires when the user confirms agreement, passing the active policy version |
| reject | — | Fires when the user taps the decline/browse-only button |
| link | `link: PrivacyLink` | Fires when a policy link chip is tapped |
| update:visible | `value: boolean` | Fires when visibility changes to sync `v-model:visible` |
| update:modelValue | `value: boolean` | Fires when visibility changes to sync default `v-model` |

## Slots

| Slot | Description |
| --- | --- |
| default | Additional body content rendered below `summary` (such as permission lists or SDK notices); enables bounded scrolling automatically |

## Methods

| Method | Description |
| --- | --- |
| `open(): void` | Opens the privacy modal programmatically |
| `close(): void` | Closes the privacy modal programmatically |
| `checkAndOpen(): boolean` | Checks local consent for the current `version`; opens the modal and returns `true` if unagreed, or `false` if already agreed |
| `hasAgreedCurrentVersion(): boolean` | Reads `storageKey` and returns whether the current `version` has been recorded as agreed |
