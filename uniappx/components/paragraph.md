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
