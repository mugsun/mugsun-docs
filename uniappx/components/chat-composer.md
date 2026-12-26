---
title: Chat Composer 对话输入栏
demo: pages/demo/media/chat-composer
---

# Chat Composer 对话输入栏

适配 AI 与即时通讯的吸底输入栏，支持语音切换、附件与停止生成。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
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

## 事件

| 事件 | 说明 |
| --- | --- |
| blur | 触发 `blur` 事件 |
| focus | 触发 `focus` 事件 |
| send | 触发 `send` 事件 |
| stop | 触发 `stop` 事件 |
| update:modelValue | 触发 `update:modelValue` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| prefix | 具名插槽 `#prefix` |
| suffix | 具名插槽 `#suffix` |
| toolbar | 具名插槽 `#toolbar` |
| top | 具名插槽 `#top` |

## 方法

| 方法 | 说明 |
| --- | --- |
| blur() | 实例方法 `blur` |
| clear() | 实例方法 `clear` |
