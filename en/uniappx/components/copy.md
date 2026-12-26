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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| text | `string` | - | 待复制的文本（默认空串；为空时静默拦截复制） |
| label | `string` | - | 未复制时展示的文案（inline 模式下默认显示 text） |
| copiedLabel | `string` | - | 复制成功后展示的反馈文案 |
| variant | `'inline' \| 'chip' \| 'button' \| 'icon'` | - | 外观形态 |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | - | 尺寸阶梯 |
| resetDelay | `number` | - | 复制后保持成功态的时长（ms） |
| toast | `boolean` | - | 复制成功是否调用系统轻提示 |
| disabled | `boolean` | - | 是否禁用 |
| haptic | `boolean` | - | 复制成功是否触发轻触觉 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| copy | Emitted on `copy` |
| error | Emitted on `error` |

## Slots

| Slot | Description |
| --- | --- |
| default | Default content |

## Methods

| Method | Description |
| --- | --- |
| copy() | Exposed instance method `copy` |
