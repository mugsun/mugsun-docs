---
title: Alert 警告条
demo: pages/demo/feedback/alert
---

# Alert 警告条

`ms-alert` 是页面内的警告条，支持主题色、浅色和填充两种样式，可带行尾操作按钮和关闭按钮。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 语义主题 -->
  <ms-alert theme="primary" :closable="false">主色提醒</ms-alert>
  <ms-alert theme="info" :closable="false">常规信息提醒</ms-alert>
  <ms-alert theme="success" :closable="false">操作成功提醒</ms-alert>
  <!-- 填充形态与标题 -->
  <ms-alert variant="solid" theme="primary" :closable="false">填充主色警告条</ms-alert>
  <ms-alert variant="solid" theme="danger" :closable="false">填充危险警告条</ms-alert>
  <ms-alert theme="warning" title="账单即将到期" :closable="false">
    请在 3 个工作日内完成续费确认，逾期将暂停部分高级功能。
  </ms-alert>
  <!-- 图标、操作与关闭 -->
  <ms-alert
    theme="primary"
    icon="time-outline"
    :closable="false"
    action="清空"
    @action="onAlertAction"
  >已恢复上次保存的草稿</ms-alert>
  <ms-alert theme="info" :show-icon="false" :closable="false" @click="onAlertBodyClick">无图标且可响应整条点击</ms-alert>
  <ms-alert theme="success">非受控默认可直接点击右侧关闭</ms-alert>
</template>

<script setup lang="ts">
function onAlertAction() : void {
  console.log('onAlertAction')
}

function onAlertBodyClick() : void {
  console.log('onAlertBodyClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| theme | `'primary' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | 主题色 |
| variant | `'light' \| 'solid'` | `'light'` | 样式变体 |
| closable | `boolean` | `true` | 是否可关闭 |
| icon | `string` | `''` | 图标名（`icons.ts`） |
| showIcon | `boolean` | `true` | 是否显示左侧图标 |
| title | `string` | `''` | 标题（可选，与默认插槽正文并存） |
| visible | `boolean` | `true` | 是否显示；支持非受控直接关闭，也可配 `v-model:visible` 重新打开 |
| action | `string` | `''` | 行尾文字按钮（如「清空」「去看看」），排在关闭键前，颜色跟随 `theme` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击警告条时触发 |
| close | — | 点击关闭按钮时触发 |
| update:visible | `value: boolean` | 点击关闭按钮后触发，值为 `false`，用于 `v-model:visible` |
| action | — | 点击行尾文字按钮时触发，不会同时触发 `click` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 正文内容 |
