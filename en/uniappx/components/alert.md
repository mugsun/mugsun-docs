---
title: Alert
demo: pages/demo/feedback/alert
---

# Alert

`ms-alert` is an in-page alert bar. It supports theme colors, light and solid styles, an optional trailing action button and closing.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'primary' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | Theme color |
| variant | `'light' \| 'solid'` | `'light'` | Style variant |
| closable | `boolean` | `true` | Whether closable |
| icon | `string` | `''` | Icon name (`icons.ts`) |
| showIcon | `boolean` | `true` | Whether to show the icon on the left |
| title | `string` | `''` | Title (optional; can coexist with default slot body) |
| visible | `boolean` | `true` | Whether visible; supports uncontrolled close and `v-model:visible` |
| action | `string` | `''` | Trailing text button placed before the close button, colored by `theme` |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the alert is tapped |
| close | — | Fires when the close button is tapped |
| update:visible | `value: boolean` | Fires with `false` after the close button is tapped; used by `v-model:visible` |
| action | — | Fires when the trailing action button is tapped without also firing `click` |

## Slots

| Slot | Description |
| --- | --- |
| default | Body content |
