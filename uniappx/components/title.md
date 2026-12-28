---
title: Title 标题
demo: pages/demo/nav/title
---

# Title 标题

`ms-title` 是标题，等级为 `h1` 到 `h6`，可选按行数省略。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 标题层级 -->
  <ms-title content="默认标题" />
  <ms-title content="一级标题 H1（可点）" level="h1" clickable @click="onTitleClick" />
  <ms-title content="二级标题 H2" level="h2" />
  <!-- 对齐与省略截断 -->
  <ms-title content="居中标题" level="h4" align="center" />
  <ms-title content="右对齐标题" level="h4" align="right" />
  <ms-title
    level="h4"
    :lines="1"
    content="这是一段很长的标题文案用来演示单行省略截断效果请不要折行"
  />
  <!-- 长按复制与自定义内容 -->
  <ms-title
    level="h4"
    selectable
    content="长按或拖拽可选中复制此标题"
  />
  <ms-title level="h4" tone="primary">2026 年度设计系统报告</ms-title>
</template>

<script setup lang="ts">
function onTitleClick() : void {
  console.log('onTitleClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| content | `string` | `''` | 标题文字 |
| level | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6'` | `'h1'` | 标题级别，`h1` 到 `h6` |
| lines | `number` | `0` | 最多显示的行数，超出部分省略；`0` 表示不限制 |
| align | `'left' \| 'center' \| 'right'` | `'left'` | 对齐方式 |
| tone | `'default' \| 'secondary' \| 'tertiary' \| 'primary'` | `'default'` | 语义色阶：默认主文字 / 次要文字 / 第三级弱化文字 / 品牌主色 |
| clickable | `boolean` | `false` | 是否展示按压态与可点光标（不影响 `@click` 触发） |
| haptic | `boolean` | `true` | 可点击时是否触发轻触觉反馈 |
| selectable | `boolean` | `false` | 是否允许长按选字复制 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击标题时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 标题内容，默认显示 `content` |
