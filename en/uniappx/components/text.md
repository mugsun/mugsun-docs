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
  <!-- 语义色与字号 -->
  <ms-text variant="secondary">次要</ms-text>
  <ms-text variant="primary">主色</ms-text>
  <ms-text variant="danger">危险</ms-text>
  <!-- 对齐方式 -->
  <ms-text align="left">左对齐文本</ms-text>
  <ms-text bold align="center">居中加粗文本</ms-text>
  <ms-text align="right" variant="secondary">右对齐辅助文案</ms-text>
  <!-- 省略与交互 -->
  <ms-text :lines="2">
    这是一段较长的文字，用来测试最大两行与省略号截断效果。超出指定行数后自动以省略号收尾，适合列表摘要场景。
  </ms-text>
  <ms-text selectable variant="secondary">长按或拖选可复制此段文本</ms-text>
  <ms-text variant="primary" @click="onTextClick">点击触发事件反馈</ms-text>
</template>

<script setup lang="ts">
function onTextClick() : void {
  console.log('onTextClick')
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
