---
title: Permission Banner 权限说明浮层
demo: pages/demo/kits/permission-banner
---

# Permission Banner 权限说明浮层

Android 权限用途顶部浮层，内置 14 项合规说明与 HX 5.39+ 自动监听。

该组件位于可选扩展包 `uni_modules/ms-kits`（导入时自动安装 `ms-ui`）。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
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

## 事件

| 事件 | 说明 |
| --- | --- |
| hide | 触发 `hide` 事件 |
| setting | 触发 `setting` 事件 |
| show | 触发 `show` 事件 |
| update:modelValue | 触发 `update:modelValue` 事件 |
| update:visible | 触发 `update:visible` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| action | 具名插槽 `#action` |

## 方法

| 方法 | 说明 |
| --- | --- |
| hide() | 实例方法 `hide` |
| openSetting() | 实例方法 `openSetting` |
| show() | 实例方法 `show` |
| showPermission() | 实例方法 `showPermission` |
