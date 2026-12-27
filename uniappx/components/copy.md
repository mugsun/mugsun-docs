---
title: Copy 复制
demo: pages/demo/basic/copy
---

# Copy 复制

一键复制文本到剪贴板，内置成功态切换与轻提示反馈。

## 基础用法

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

## 使用要点

- `text` 为空字符串时自动禁点，不会向剪贴板写入空值或占位数据。
- `chip` 与 `button` 在切换「已复制」前会锁定原宽，避免视觉跳动。
- Web 端若 `setClipboardData` 失败，会自动降级至 `navigator.clipboard`。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| text | `string` | `''` | 待复制文本；为空串时自动进入禁用态并静默拦截复制 |
| label | `string` | `''` | 未复制时展示文案（`inline` 形态留空默认显示 `text`，其余形态默认显示「复制」） |
| copiedLabel | `string` | `'已复制'` | 复制成功后的反馈文案（默认文案自动本地化，`inline` 形态保持原文不跳宽） |
| variant | `'inline' \| 'chip' \| 'button' \| 'icon'` | `'chip'` | 外观形态：`inline` 行内文本、`chip` 浅色胶囊、`button` 主色按钮、`icon` 纯图标方钮 |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 尺寸阶梯（未传时继承外层 `<ms-config-provider>`） |
| resetDelay | `number` | `1800` | 复制成功后保持对勾状态的时长（ms）；`<= 0` 时不自动复原 |
| toast | `boolean` | `false` | 复制成功后是否弹出轻提示 |
| disabled | `boolean` | `false` | 是否禁用复制交互 |
| haptic | `boolean` | `true` | 复制成功后是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| copy | `(text: string)` | 写入剪贴板成功后触发，返回实际复制的文本内容 |
| error | `(err: any)` | 剪贴板写入及 Web 端降级路径均失败时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ copied, copy, disabled }` | 自定义复制触发器内部内容，接收当前状态与触发函数 `copy()` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `copy()` | 编程式复制 `text` 到剪贴板；当 `disabled` 为 `true`、`text` 为空或正在复制中时自动忽略 |
