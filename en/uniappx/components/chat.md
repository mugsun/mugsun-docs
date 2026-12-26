---
title: Chat
demo: pages/demo/media/chat
---

# Chat

`ms-chat` is a chat message list with role-based bubbles. Assistant messages support Markdown, collapsible reasoning and an action bar.

With `height` set, the list scrolls inside a fixed height and jumps to the bottom when messages change. It does not include an input area.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| messages | `Record<string, any>[]` | `[]` | Messages; each item supports role / text / format / name / avatar / datetime / status / thinking / id |
| layout | `string` | `'both'` | Bubble layout: both / left |
| variant | `string` | `'base'` | Bubble style: base / outline / text |
| reverse | `boolean` | `false` | Whether to render in reverse (common when newest is at bottom) |
| loadingText | `string` | `'正在思考…'` | Text shown while a message is `pending`; the default is Chinese for "Thinking…" |
| errorText | `string` | `'生成失败，点击重试'` | Text shown when a message is in the `error` state; the default is Chinese for "Generation failed, tap to retry" |
| showActions | `boolean` | `true` | Whether to show the action bar under assistant messages |
| actions | `string` | `'copy,retry,good,bad'` | Action items, separated by commas |
| height | `number` | `0` | List height (px); when above 0 the list scrolls inside the component |
| autoScroll | `boolean` | `true` | Whether to scroll to the bottom when messages change |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| message-click | `payload: Record<string, any>` | Fires when a bubble is tapped; `payload` has `index`, `role` and `text` |
| retry | `payload: Record<string, any>` | Fires when a failed message or the retry action is tapped; `payload.index` is the message index |
| action | `payload: Record<string, any>` | Fires when an action button is tapped; `payload` has `index`, `name`, `text` and `id` |
| thinking-toggle | `payload: Record<string, any>` | Fires when the reasoning block is expanded or collapsed; `payload` has `index` and `collapsed` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `scrollToBottom()` | Scrolls to the bottom of the list; only works when `height` is above 0 |
