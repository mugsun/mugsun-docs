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

function onNotify(): void {
  showMsToast({ message: 'Saved', theme: 'success' })
}
</script>
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| active | `boolean` | - | 是否启用并自动注册为当前页反馈宿主 |
| customClass | `string` | - | 外部自定义样式类 |

## 方法

| 方法 | 说明 |
| --- | --- |
| activateFeedbackHost() | 实例方法 `activateFeedbackHost` |
| deactivateFeedbackHost() | 实例方法 `deactivateFeedbackHost` |
| hideLoading() | 实例方法 `hideLoading` |
| hideToast() | 实例方法 `hideToast` |
| showActionSheet() | 实例方法 `showActionSheet` |
| showLoading() | 实例方法 `showLoading` |
| showModal() | 实例方法 `showModal` |
| showToast() | 实例方法 `showToast` |
