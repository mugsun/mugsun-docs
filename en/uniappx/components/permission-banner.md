---
title: Permission Banner
demo: pages/demo/kits/permission-banner
---

# Permission Banner

Android permission rationale banner with 14 built-in presets and HX 5.39+ auto listener.

This component ships in the optional `uni_modules/ms-kits` package (auto-depends on `ms-ui`).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-permission-banner />
  <!-- 模拟各权限用途浮层 -->
  <ms-permission-banner
    ref="bannerRef"
    :auto-listen="false"
    :auto-hide-ms="8000"
    @show="onShow"
    @hide="onHide"
    @setting="onSetting"
  >
    <template #action="{ openSetting }">
      <ms-button size="sm" variant="outline" theme="primary" @click="openSetting">前往系统设置</ms-button>
    </template>
  </ms-permission-banner>
  <!-- 受控显隐与自定义说明 -->
  <ms-permission-banner
    v-model:visible="customVisible"
    :auto-listen="false"
    title="蓝牙配对权限使用说明"
    desc="用于发现附近智能外设并完成一键配对连接，不会采集位置或通讯录隐私。"
  />
</template>

<script setup lang="ts">
const bannerRef = ref<any>(null)

const customVisible = ref(false)

function onShow(info: { title: string; desc: string }): void {
  console.log('onShow', info)
}

function onHide(): void {
  console.log('onHide')
}

function onSetting(info: { permissions: string[] }): void {
  console.log('onSetting', info)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- On Android, `autoListen` is enabled by default and hooks into `uni.createRequestPermissionListener()` to slide in on system prompts and dismiss automatically on completion.
- Simultaneous permission requests are deduplicated and merged automatically; pass `descriptions` to override or extend the 14 built-in Android permission presets.
- While open, the banner registers with the global back stack and supports Web `Escape` dismissal; use the `#action` slot to link users directly to system app settings.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| autoListen | `boolean` | `true` | Automatically registers `uni.createRequestPermissionListener()` on Android |
| visible | `boolean` | `false` | Controlled visibility supporting `v-model:visible` (useful for iOS, Web, Mini Program, or manual triggers) |
| modelValue | `boolean \| null` | `null` | Controlled visibility for default `v-model` (takes precedence over `visible` when non-null) |
| title | `string` | `'应用权限使用说明'` | Fallback heading when a permission is not found in the guide map (auto-localized by locale) |
| desc | `string` | `'该权限仅用于当前正在使用的功能，拒绝后不影响其他核心体验。'` | Fallback rationale description (auto-localized by locale) |
| description | `string` | `''` | Alias for `desc`; takes precedence over `desc` when non-empty |
| descriptions | `Record<string, PermissionGuideEntry>` | `{}` | Custom `{ title, desc }` map keyed by Android permission name to override or extend the 14 built-in presets |
| autoHideMs | `number` | `0` | Auto-dismiss delay in milliseconds after manual display (`0` disables auto-hide) |
| tone | `'default' \| 'primary' \| 'warning' \| 'danger'` | `'default'` | Visual semantic tone: `default` elevated card, `primary` soft tint, `warning` soft amber, or `danger` soft red |
| zIndex | `number` | `0` | Overlay z-index (`0` delegates to the global overlay stack) |
| haptic | `boolean` | `true` | Triggers light haptic feedback when tapping close or opening settings |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| show | `payload: { title: string; desc: string }` | Fires when the banner is shown via instance methods or the Android auto listener |
| hide | — | Fires when the banner is dismissed |
| setting | `payload: { permissions: string[] }` | Fires before opening system authorization settings via `openSetting()`, passing active permission keys |
| update:visible | `value: boolean` | Fires when visibility changes to sync `v-model:visible` |
| update:modelValue | `value: boolean` | Fires when visibility changes to sync default `v-model` |

## Slots

| Slot | Description |
| --- | --- |
| action | Footer action area receiving `{ openSetting: () => void }` scoped prop for opening app authorization settings |

## Methods

| Method | Description |
| --- | --- |
| `show(customTitle?: string, customDesc?: string): void` | Displays the banner manually, falling back to `title` and `desc` when omitted |
| `showPermission(permission: string \| string[]): void` | Resolves one or more Android permission keys (merging multiple entries) and displays the banner |
| `hide(): void` | Dismisses the banner immediately and clears pending auto-hide timers |
| `openSetting(): void` | Emits `setting` and invokes `uni.openAppAuthorizeSetting()` on App and WeChat Mini Program |
