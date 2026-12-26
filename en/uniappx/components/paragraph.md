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
    clickable
    content="Mugsun 是一套面向 uni-app x 的多端组件库，强调设计令牌驱动与一致的视觉体验。"
    @click="onParaClick"
  />
  <ms-paragraph tone="primary" content="品牌强调：重要导读与高亮说明。" />
  <ms-paragraph tone="secondary" content="次要说明用于补充上下文，字色更柔和，不喧宾夺主。" />
  <!-- 内置展开收起、一键复制与长链防撑破 -->
  <ms-paragraph
    :lines="2"
    expandable
    copyable
    content="这是一段较长的段落正文，用于演示内置两行省略截断与智能展开收起效果。仅当内容真实超出指定行数时才自动展示操作按钮，同时支持一键复制到剪贴板，兼顾列表卡片的整洁与阅读完整性。"
    @expand-change="onExpandChange"
    @copy="onCopy"
  />
  <ms-paragraph
    size="sm"
    tone="secondary"
    break-all
    copyable
    content="https://docs.mugsun.dev/components/paragraph/very-long-unbroken-reference-token-20261222-v11"
    @copy="onCopy"
  />
  <!-- 字号阶梯、装饰与对齐 -->
  <ms-paragraph size="xl" strong content="特大号加粗导语，适合首屏核心摘要。" />
  <ms-paragraph size="lg" content="大号正文用于章节导读与重要结论。" />
  <ms-paragraph size="sm" tone="secondary" selectable content="小号辅助说明支持长按选中复制，阅读节奏舒展不局促。" />
</template>

<script setup lang="ts">
function onParaClick() : void {
  console.log('onParaClick')
}

function onExpandChange(isOpen: boolean) : void {
  console.log('onExpandChange')
}

function onCopy() : void {
  console.log('onCopy')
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
