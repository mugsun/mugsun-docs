---
title: Paragraph 段落
demo: pages/demo/display/paragraph
---

# Paragraph 段落

`ms-paragraph` 用于显示段落正文，可选次要文字颜色和按行数省略。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `''` | 文字内容 |
| tone | `'default' \| 'secondary' \| 'success' \| 'warning' \| 'danger'` | `'default'` | 颜色：default / secondary / success / warning / danger |
| lines | `number` | `0` | 最多显示的行数，超出部分省略；`0` 表示不限制 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击段落时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 段落内容，默认显示 `content` |
