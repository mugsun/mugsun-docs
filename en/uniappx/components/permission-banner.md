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
const customVisible = ref(false)

function onShow(info: { title: string }) : void {
  console.log('onShow')
}

function onHide() : void {
  console.log('onHide')
}

function onSetting() : void {
  console.log('onSetting')
}

function openSetting(e: any) : void {
  console.log('openSetting')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| autoListen | `boolean` | - | 是否在 Android 上自动注册 uni.createRequestPermissionListener() 监听 |
| visible | `boolean` | - | 受控显隐（支持 v-model:visible，用于 iOS/Web/小程序或手动触发） |
| modelValue | `boolean \| null` | - | 受控显隐（兼容默认 v-model） |
| title | `string` | - | 默认标题（未命中已知权限映射表时作为通用兜底） |
| desc | `string` | - | 默认用途说明 |
| description | `string` | - | desc 别名：默认用途说明 |
| descriptions | `Record<string, any>` | - | 自定义权限说明映射表（覆盖或扩展内置常见 Android 权限文案） |
| autoHideMs | `number` | - | 手动展示后的自动收起时长（ms，0 表示不自动收起） |
| zIndex | `number` | - | 浮层层级 |
| haptic | `boolean` | - | 点击关闭按钮是否触发轻触觉 |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| hide | Emitted on `hide` |
| setting | Emitted on `setting` |
| show | Emitted on `show` |
| update:modelValue | Emitted on `update:modelValue` |
| update:visible | Emitted on `update:visible` |

## Slots

| Slot | Description |
| --- | --- |
| action | Named slot `#action` |

## Methods

| Method | Description |
| --- | --- |
| hide() | Exposed instance method `hide` |
| openSetting() | Exposed instance method `openSetting` |
| show() | Exposed instance method `show` |
| showPermission() | Exposed instance method `showPermission` |
