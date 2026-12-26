---
title: Paragraph
demo: pages/demo/display/paragraph
---

# Paragraph

`ms-paragraph` displays body text, with an optional secondary color and truncation by line count.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与语义色 -->
  <ms-paragraph
    content="Mugsun 是一套面向 uni-app x 的多端组件库，强调设计令牌驱动与一致的视觉体验。"
    @click="onParaClick"
  />
  <ms-paragraph tone="secondary" content="次要说明用于补充上下文，字色更柔和，不喧宾夺主。" />
  <ms-paragraph tone="success" content="成功提示：资料已保存。" />
  <!-- 字号与行数截断 -->
  <ms-paragraph size="lg" content="大号段落用于导读或重点说明。" />
  <ms-paragraph size="sm" tone="secondary" content="小号段落用于辅助说明与备注信息。" />
  <ms-paragraph
    :lines="2"
    content="这是一段较长的段落文案，用于演示超过两行时的省略截断效果。超出指定行数后自动以省略号收尾，避免在列表卡片场景里撑高布局。"
  />
</template>

<script setup lang="ts">
function onParaClick() : void {
  console.log('onParaClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| content | `string` | `''` | Text content |
| tone | `'default' \| 'secondary' \| 'success' \| 'warning' \| 'danger'` | `'default'` | Color: default / secondary / success / warning / danger |
| lines | `number` | `0` | Maximum number of lines before truncation; `0` for no limit |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the paragraph is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Paragraph content; `content` by default |
