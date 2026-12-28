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

## 使用要点

- Android 默认开启 `autoListen`，挂载即可监听系统权限弹窗并自动滑出与收起。
- 同时申请多项权限时自动去重合并文案，传 `descriptions` 可覆盖内置 14 项预设。
- 弹出后支持返回键与 Web `Escape` 关闭，通过 `#action` 插槽可引导跳系统设置。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| autoListen | `boolean` | `true` | 是否在 Android 上自动注册 `uni.createRequestPermissionListener()` 监听 |
| visible | `boolean` | `false` | 受控显隐，支持 `v-model:visible`（适合 iOS / Web / 小程序或手动触发） |
| modelValue | `boolean \| null` | `null` | 受控显隐，兼容默认 `v-model`（非 `null` 时优先于 `visible`） |
| title | `string` | `'应用权限使用说明'` | 默认标题，未命中权限映射表时作为兜底（随语言自动本地化） |
| desc | `string` | `'该权限仅用于当前正在使用的功能，拒绝后不影响其他核心体验。'` | 默认用途说明（随语言自动本地化） |
| description | `string` | `''` | `desc` 的别名，非空时优先于 `desc` |
| descriptions | `Record<string, PermissionGuideEntry>` | `{}` | 自定义权限说明映射表（`{ title, desc }`），覆盖或扩展内置 14 项 Android 预设 |
| autoHideMs | `number` | `0` | 手动展示后的自动收起延迟（ms），`0` 表示不自动收起 |
| tone | `'default' \| 'primary' \| 'warning' \| 'danger'` | `'default'` | 视觉语义风格：`default` 浮层卡片 / `primary` 柔和主色 / `warning` 警告柔底 / `danger` 危险柔底 |
| zIndex | `number` | `0` | 浮层层级，`0` 时由全局弹层栈自动分配 |
| haptic | `boolean` | `true` | 点击关闭或前往设置按钮时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 自定义根节点外部样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| show | `payload: { title: string; desc: string }` | 浮层通过实例方法或 Android 自动监听弹出时触发 |
| hide | — | 浮层关闭收起时触发 |
| setting | `payload: { permissions: string[] }` | 调用 `openSetting()` 跳转系统授权页前触发，携带当前权限列表 |
| update:visible | `value: boolean` | 显隐状态变化时触发，用于 `v-model:visible` 同步 |
| update:modelValue | `value: boolean` | 显隐状态变化时触发，用于默认 `v-model` 同步 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| action | 底部操作区插槽，作用域参数 `{ openSetting: () => void }`，常用于放置前往系统设置按钮 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `show(customTitle?: string, customDesc?: string): void` | 手动弹出浮层，未传文案时回退到 `title` 与 `desc` |
| `showPermission(permission: string \| string[]): void` | 按单个或多个 Android 权限名自动解析说明（多权限自动去重合并）并弹出 |
| `hide(): void` | 立即收起浮层并清理延时与自动关闭定时器 |
| `openSetting(): void` | 派发 `setting` 事件并在 App 与微信小程序端调用 `uni.openAppAuthorizeSetting()` |
