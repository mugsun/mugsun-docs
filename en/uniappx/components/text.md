---
title: Text
demo: pages/demo/basic/text
---

# Text

`ms-text` is a text component. `variant` picks a semantic color; size, weight and alignment are configurable, and long text can be truncated by line count.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认与语义色 -->
  <ms-text>默认正文，直接写入文字即可使用。</ms-text>
  <ms-text variant="secondary" align="center">次要</ms-text>
  <ms-text variant="tertiary" align="center">辅助</ms-text>
  <!-- 关键词与正则高亮 -->
  <ms-text
    :highlight="['蒸汽模式', 'C++', 'API']"
    text="搜索命中：uni-app x 蒸汽模式下的 C++ 与 api 均安全高亮且保留原文大小写。"
    @highlight-click="onHighlightClick"
  />
  <ms-text
    :highlight-reg="['1[3-9]\\d{9}', '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', '《[^》]+》']"
    highlight-tone="primary"
    text="点击高亮项可响应：客服 13800138000、邮箱 hi@mugsun.com，请先阅读《用户协议》与《隐私政策》。"
    @highlight-click="onHighlightClick"
  />
  <!-- 对齐、装饰线与一键复制 -->
  <ms-text align="left">左对齐文本</ms-text>
  <ms-text bold align="center">居中加粗文本</ms-text>
  <ms-text align="right" variant="secondary">右对齐辅助文案</ms-text>
  <!-- 多行省略与长按选字 -->
  <ms-text :lines="2">
    这是一段较长的摘要文字，用来验证两行截断与省略号收尾效果。超出两行后自动以省略号结束，保持列表卡片高度一致。
  </ms-text>
  <ms-text selectable variant="secondary">长按或拖选可自由复制本段说明文字</ms-text>
</template>

<script setup lang="ts">
function onHighlightClick(e: Record<string, any>) : void {
  console.log('onHighlightClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| variant | `'default' \| 'secondary' \| 'primary' \| 'danger' \| 'success' \| 'warning'` | `'default'` | Semantic color |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |
| bold | `boolean` | `false` | Whether bold |
| lines | `number` | `0` | Maximum number of lines before truncation; `0` for no limit |
| selectable | `boolean` | `false` | Whether the text can be selected |
| align | `'left' \| 'center' \| 'right'` | `'left'` | Alignment |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the text is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Text content |
