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
