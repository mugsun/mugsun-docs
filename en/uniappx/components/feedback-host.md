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

const hostRef = ref<any>(null)

function onNotify(): void {
  showMsToast({ message: 'Saved', type: 'success' })
}
</script>
```

## Usage notes

- Child overlays mount lazily on first call, keeping zero idle DOM nodes on initial page render.
- Place `<ms-feedback-host />` inside the `#overlay` slot of `<ms-page>` so overlays are never clipped by scrollers or destroyed on status switches.
- In multi-tab apps, call `activateFeedbackHost()` inside `onPageShow` to promote the visible tab's host to the top of the stack.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| active | `boolean` | `true` | Automatically registers as the active imperative feedback host on mount; setting `false` unregisters it |
| customClass | `string` | `''` | Extra CSS class applied to the root wrapper |

## Methods

| Method | Description |
| --- | --- |
| `activateFeedbackHost(): void` | Promotes this host instance to the top of the global feedback host stack |
| `deactivateFeedbackHost(): void` | Unregisters this host instance from the global feedback host stack |
| `showToast(opts: MsToastOptions): void` | Displays an in-page toast (`message`, `type`, `duration`, `mask`) |
| `hideToast(): void` | Dismisses the currently visible toast on this host |
| `showLoading(message?: string): void` | Shows a persistent masked loading toast (`duration: 0`; defaults to localized loading text) |
| `hideLoading(): void` | Dismisses the loading indicator on this host |
| `showModal(opts: MsModalOptions): Promise<boolean>` | Opens a modal dialog; resolves `true` on confirm and `false` on cancel, close, or unmount |
| `showActionSheet(opts: MsActionSheetOptions): Promise<number>` | Opens an action sheet; resolves with the selected zero-based index or `-1` on cancel, close, or unmount |
