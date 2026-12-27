---
title: Copy
demo: pages/demo/basic/copy
---

# Copy

One-tap clipboard copy trigger with transient copied state and toast feedback.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态与空值拦截 -->
  <ms-copy text="MS-2026-8848" @copy="onCopy" />
  <ms-copy />
  <ms-copy text="DISABLED-KEY" label="已禁用" disabled />
  <!-- 四种外观形态 -->
  <ms-copy text="ORD-20261219-0921" variant="inline" @copy="onCopy" @error="onCopyError" />
  <ms-copy text="https://ms-ui.dev" label="复制链接" variant="chip" @copy="onCopy" @error="onCopyError" />
  <ms-copy text="npm i ms-ui" label="复制安装命令" variant="button" @copy="onCopy" @error="onCopyError" />
  <!-- 五档尺寸阶梯 -->
  <ms-copy text="SIZE-XS" label="超小" size="xs" @copy="onCopy" />
  <ms-copy text="SIZE-SM" label="小号" size="sm" @copy="onCopy" />
  <ms-copy text="SIZE-MD" label="中号" size="md" @copy="onCopy" />
  <!-- 自定义成功文案与轻提示 -->
  <ms-copy
    text="MUGSUN-VIP-2026"
    label="复制口令并提示"
    copied-label="口令已就绪"
    toast
    @copy="onCopy"
  />
  <ms-copy text="INVITE-8899" variant="chip" @copy="onCopy">
    <template #default="{ copied }">
      <text :class="copied ? 'demo-copy-slot demo-copy-slot--copied' : 'demo-copy-slot'">{{ copied ? '邀请码已复制' : '复制邀请码' }}</text>
    </template>
  </ms-copy>
</template>

<script setup lang="ts">
function onCopy(val: string) : void {
  console.log('onCopy')
}

function onCopyError(err: any) : void {
  console.log('onCopyError')
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- An empty `text` prop automatically disables the trigger so empty strings are never written to the clipboard.
- `chip` and `button` variants snapshot and lock their resting width before switching to the copied state to prevent layout shift.
- On Web, if `uni.setClipboardData` fails, the component falls back to `navigator.clipboard.writeText` and then `document.execCommand('copy')`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| text | `string` | `''` | Text to copy; disables interaction silently when empty |
| label | `string` | `''` | Resting label (`inline` defaults to `text`; other variants default to localized "Copy") |
| copiedLabel | `string` | `'已复制'` | Label shown after copying succeeds (auto-localized by locale; `inline` keeps original text to avoid width jumps) |
| variant | `'inline' \| 'chip' \| 'button' \| 'icon'` | `'chip'` | Visual style: `inline` text, `chip` soft pill, `button` solid CTA, or `icon` square icon trigger |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Size tier (inherits from `<ms-config-provider>` when omitted) |
| resetDelay | `number` | `1800` | Duration in ms to hold the copied checkmark state before resetting (`<= 0` keeps it indefinitely) |
| toast | `boolean` | `false` | Shows a toast confirmation on successful copy |
| disabled | `boolean` | `false` | Disables copy interaction |
| haptic | `boolean` | `true` | Triggers light haptic feedback after copying succeeds |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| copy | `(text: string)` | Fires after the text is written to the clipboard, passing the copied string |
| error | `(err: any)` | Fires when clipboard writing and all Web fallbacks fail |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | `{ copied, copy, disabled }` | Custom trigger content receiving the copied flag, `copy()` handler, and effective disabled state |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `copy()` | Programmatically copies `text` to the clipboard; ignored when disabled, empty, or already in progress |
