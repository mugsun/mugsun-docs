---
title: Chat Composer
demo: pages/demo/media/chat-composer
---

# Chat Composer

Sticky chat input bar for AI and IM supporting attachments, voice toggle, and stop action.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-chat-composer
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
    :bordered="false"
    @send="onSend"
  />
  <ms-chat-composer
    v-model="previewDraft"
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
    show-count
    :maxlength="200"
    @send="onPreviewSend"
  >
    <template #toolbar>
      <ms-tag :theme="deepThink ? 'primary' : 'default'" size="sm" checkable :checked="deepThink" @click="toggleDeepThink">深度思考</ms-tag>
    </template>
  </ms-chat-composer>
  <ms-chat-composer
    model-value=""
    placeholder="当前会话已归档，暂不可输入"
    :disabled="true"
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
  />
</template>

<script setup lang="ts">
const deepThink = ref(true)

const previewDraft = ref('帮我整理本周发布清单与回归要点')

function onSend(text: string) : void {
  console.log('onSend')
}

function onPreviewSend(text: string) : void {
  console.log('onPreviewSend')
}

function toggleDeepThink(): void {
  deepThink.value = !deepThink.value
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | - | 输入框双向绑定值 |
| placeholder | `string` | - | 占位提示文案 |
| streaming | `boolean` | - | 是否正在流式生成（显示停止按钮） |
| disabled | `boolean` | - | 是否禁用 |
| maxlength | `number` | - | 最大字符长度 |
| showCount | `boolean` | - | 是否显示字数统计（默认 false；传入 true 或接近 maxlength 时显示） |
| clearOnSend | `boolean` | - | 发送后是否自动清空输入框 |
| autoFocus | `boolean` | - | 自动聚焦 |
| holdKeyboard | `boolean` | - | 点击发送/停止时是否保持键盘不收起（App/小程序） |
| enterToSend | `boolean` | - | 桌面 Web 是否启用 Enter 发送、Shift+Enter 换行 |
| safeAreaInsetBottom | `boolean` | - | 底部安全区适配 |
| keyboardAvoid | `boolean` | - | 是否自动避让软键盘 |
| bordered | `boolean` | - | 是否显示顶部分割线 |
| haptic | `boolean` | - | 发送/停止时是否触发触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## Events

| Event | Description |
| --- | --- |
| blur | Emitted on `blur` |
| focus | Emitted on `focus` |
| send | Emitted on `send` |
| stop | Emitted on `stop` |
| update:modelValue | Emitted on `update:modelValue` |

## Slots

| Slot | Description |
| --- | --- |
| prefix | Named slot `#prefix` |
| suffix | Named slot `#suffix` |
| toolbar | Named slot `#toolbar` |
| top | Named slot `#top` |

## Methods

| Method | Description |
| --- | --- |
| blur() | Exposed instance method `blur` |
| clear() | Exposed instance method `clear` |
