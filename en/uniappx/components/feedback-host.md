---
title: Feedback Host
---

# Feedback Host

Standalone lazy-mounted host for imperative toasts, modals, loading, and action sheets.

## Basic usage

Mount `<ms-feedback-host />` inside `<ms-page #overlay>` or page root to host imperative toasts, modals, and action sheets on pages without `ms-feedback-dialog`:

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| active | `boolean` | - | 是否启用并自动注册为当前页反馈宿主 |
| customClass | `string` | - | 外部自定义样式类 |

## Methods

| Method | Description |
| --- | --- |
| activateFeedbackHost() | Exposed instance method `activateFeedbackHost` |
| deactivateFeedbackHost() | Exposed instance method `deactivateFeedbackHost` |
| hideLoading() | Exposed instance method `hideLoading` |
| hideToast() | Exposed instance method `hideToast` |
| showActionSheet() | Exposed instance method `showActionSheet` |
| showLoading() | Exposed instance method `showLoading` |
| showModal() | Exposed instance method `showModal` |
| showToast() | Exposed instance method `showToast` |
