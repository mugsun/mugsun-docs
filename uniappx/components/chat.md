---
title: Chat 对话
demo: pages/demo/media/chat
---

# Chat 对话

`ms-chat` 是对话消息列表，按角色显示气泡，助手消息支持 Markdown、可折叠的思考过程和操作栏。

设置 `height` 后列表在固定高度内滚动，消息变化时自动滚到底部。组件不包含输入区。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础对话 -->
  <ms-chat :messages="basic" @message-click="onMessage" @action="onAction" />
  <!-- Markdown、思考折叠与操作 -->
  <ms-chat :messages="richMsgs" @thinking-toggle="onThink" @action="onAction" />
  <!-- 状态与气泡样式 -->
  <ms-chat :messages="statusMsgs" @retry="onRetry" />
  <ms-chat :messages="outlineMsgs" variant="outline" layout="left" />
  <ms-chat />
</template>

<script setup lang="ts">
const mdAssistant = rich(
  'assistant',
  '## 能力\n- **Markdown** 正文排版\n- *思考过程* 折叠展开\n- 快捷复制、重试与点赞反馈',
  '助手',
  '10:29',
  '',
)

function msg(role: string, text: string): Record<string, any> {
  const row: Record<string, any> = {}
  row['role'] = role
  row['text'] = text
  return row
}

function rich(
  role: string,
  text: string,
  name: string,
  datetime: string,
  status: string,
): Record<string, any> {
  const row = msg(role, text)
  row['name'] = name
  row['datetime'] = datetime
  row['status'] = status
  return row
}

const basic = ref([
  msg('user', '帮我总结一下这份发布说明。'),
  msg('assistant', '本次新增图表与 Markdown 渲染，并补齐了编辑器与调试面板。'),
] as Record<string, any>[])

const outlineMsgs = ref([
  rich('user', '左对齐描边气泡示例。', '用户', '10:33', ''),
  rich('assistant', '适合问答或客服记录展示。', '助手', '10:33', ''),
] as Record<string, any>[])

const richMsgs = ref([
  rich('user', '支持哪些 AI 对话特性？', '产品', '10:28', ''),
  mdAssistant,
] as Record<string, any>[])

const statusMsgs = ref([
  rich('assistant', '', '助手', '10:30', 'pending'),
  rich('assistant', '', '助手', '10:31', 'error'),
  rich('assistant', '正在流式生成发布摘要：', '助手', '10:32', 'streaming'),
] as Record<string, any>[])

function onMessage(payload: Record<string, any>) : void {
  console.log('onMessage')
}

function onAction(payload: Record<string, any>) : void {
  console.log('onAction')
}

function onThink(payload: Record<string, any>) : void {
  console.log('onThink')
}

function onRetry(_payload: Record<string, any>) : void {
  console.log('onRetry')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| messages | `Record<string, any>[]` | `[]` | 消息列表，每项支持 role / text / format / name / avatar / datetime / status / thinking / id |
| layout | `string` | `'both'` | 气泡布局：both / left |
| variant | `string` | `'base'` | 气泡样式：base / outline / text |
| reverse | `boolean` | `false` | 是否倒序渲染（最新在下时常用） |
| loadingText | `string` | `'正在思考…'` | 消息处于 `pending` 状态时显示的文字 |
| errorText | `string` | `'生成失败，点击重试'` | 消息处于 `error` 状态时显示的文字 |
| showActions | `boolean` | `true` | 是否显示助手消息下方的操作栏 |
| actions | `string` | `'copy,retry,good,bad'` | 操作项，用逗号分隔 |
| height | `number` | `0` | 列表高度（px）；大于 0 时在组件内部滚动 |
| autoScroll | `boolean` | `true` | 消息变化时是否自动滚到底部 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| message-click | `payload: Record<string, any>` | 点击消息气泡时触发，`payload` 含 `index`、`role` 和 `text` |
| retry | `payload: Record<string, any>` | 点击出错的消息或操作栏里的重试时触发，`payload.index` 是消息下标 |
| action | `payload: Record<string, any>` | 点击操作栏按钮时触发，`payload` 含 `index`、`name`、`text` 和 `id` |
| thinking-toggle | `payload: Record<string, any>` | 展开或收起思考过程时触发，`payload` 含 `index` 和 `collapsed` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `scrollToBottom()` | 滚动到列表底部，仅在 `height` 大于 0 时有效 |
