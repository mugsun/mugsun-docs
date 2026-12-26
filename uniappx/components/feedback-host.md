---
title: Feedback Host 反馈宿主
---

# Feedback Host 反馈宿主

独立承接命令式轻提示、弹窗与动作面板的按需懒挂载宿主组件。

## 基础用法

将 `<ms-feedback-host />` 放入 `<ms-page #overlay>` 或页面根部，承接命令式轻提示与弹窗：

```vue
<template>
  <ms-page title="Example" auto-theme>
    <ms-button theme="primary" @click="onNotify">Show Toast</ms-button>
    <template #overlay>
      <ms-feedback-host ref="hostRef" />
    </template>
  </ms-page>
</template>

<script setup lang="ts">
import { showMsToast } from '@/uni_modules/ms-ui'

const hostRef = ref<any>(null)

function onNotify(): void {
  showMsToast({ message: 'Saved', type: 'success' })
}
</script>
```

## 使用要点

- 内部采用按需懒挂载，未触发任何反馈前渲染零个子节点，不影响首屏开销。
- 推荐放入 `<ms-page>` 的 `#overlay` 插槽，避免被滚动容器裁切或切态销毁。
- 多 TabBar 页切换回前台时，在 `onPageShow` 调用 `activateFeedbackHost()` 置顶宿主。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| active | `boolean` | `true` | 是否自动注册为当前页面的命令式反馈宿主；设为 `false` 时自动注销 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `activateFeedbackHost(): void` | 将本实例置顶激活为当前全局反馈宿主（多 TabBar 页可在 `onPageShow` 调用） |
| `deactivateFeedbackHost(): void` | 从全局反馈宿主栈中注销本实例 |
| `showToast(opts: MsToastOptions): void` | 在本宿主内弹出轻提示（支持 `message`、`type`、`duration`、`mask`） |
| `hideToast(): void` | 隐藏本宿主当前显示的轻提示 |
| `showLoading(message?: string): void` | 显示带遮罩的持久加载提示（`duration: 0`，缺省使用本地化加载文案） |
| `hideLoading(): void` | 隐藏本宿主当前的加载提示 |
| `showModal(opts: MsModalOptions): Promise<boolean>` | 显示确认弹窗；点击确定解析为 `true`，取消、关闭或卸载时解析为 `false` |
| `showActionSheet(opts: MsActionSheetOptions): Promise<number>` | 显示底部动作面板；选中返回项下标（`0` 起），取消、关闭或卸载时返回 `-1` |
