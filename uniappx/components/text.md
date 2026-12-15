---
title: Text 文本
demo: pages/demo/basic/text
---

# Text 文本

`ms-text` 是文字组件，用 `variant` 选择语义颜色，可以设置字号、加粗和对齐，也可以按行数省略。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| variant | `'default' \| 'secondary' \| 'primary' \| 'danger' \| 'success' \| 'warning'` | `'default'` | 语义颜色 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| bold | `boolean` | `false` | 是否加粗 |
| lines | `number` | `0` | 最多显示的行数，超出部分省略；`0` 表示不限制 |
| selectable | `boolean` | `false` | 文字是否可以选中 |
| align | `'left' \| 'center' \| 'right'` | `'left'` | 对齐方式 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击文字时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 文字内容 |
