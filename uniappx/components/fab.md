---
title: Fab 悬浮球
demo: pages/demo/feedback/fab
---

# Fab 悬浮球

`ms-fab` 是悬浮按钮，固定在页面的某个角落或底部中间。开启 `expandable` 后点击可以展开一组子操作。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础样式与定位 -->
  <ms-fab local inset="sm" position="bottom-left" text="新建" @click="onFabClick" />
  <ms-fab local inset="sm" position="bottom-right" @click="onFabClick" />
  <ms-fab local inset="sm" position="bottom-center" icon="customer-service-line" text="客服" @click="onFabClick" />
  <!-- 可展开菜单 -->
  <ms-fab
    local
    inset="sm"
    position="bottom-left"
    expandable
    v-model:expanded="modelExpanded"
    :actions="leftActions"
    @expand-change="onExpandChange"
    @action="onActionTap"
  />
  <ms-fab
    local
    inset="sm"
    position="bottom-right"
    expandable
    v-model:expanded="rightExpanded"
    icon="edit-line"
    :actions="rightActions"
    @expand-change="onRightExpandChange"
    @action="onActionTap"
  />
  <!-- 禁用状态 -->
  <ms-fab local inset="sm" position="bottom-right" disabled @click="onDisabledLeak" />
</template>

<script setup lang="ts">
const leftActions = [
  { key: 'add', text: '添加', icon: 'add-line' } as Record<string, any>,
  { key: 'star', text: '收藏', icon: 'star-line' } as Record<string, any>,
  { key: 'share', text: '分享', icon: 'share-line' } as Record<string, any>,
] as Record<string, any>[]

const modelExpanded = ref(false)

const rightActions = [
  { key: 'doc', text: '新建文档', icon: 'document-text' } as Record<string, any>,
  { key: 'import', text: '导入', icon: 'download-line' } as Record<string, any>,
  { key: 'archive', text: '归档', icon: 'lock-line', disabled: true } as Record<string, any>,
] as Record<string, any>[]

const rightExpanded = ref(true)

function onFabClick() : void {
  console.log('onFabClick')
}

function onExpandChange(next: boolean) : void {
  console.log('onExpandChange')
}

function onActionTap(payload: any) : void {
  console.log('onActionTap')
}

function onRightExpandChange(next: boolean): void {
  if (next) modelExpanded.value = false
}

function onDisabledLeak() : void {
  console.log('onDisabledLeak')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| icon | `string` | `'add-line'` | 图标名（icons.uts） |
| text | `string` | `''` | 主按钮旁文案；空则仅图标 |
| position | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left' \| 'bottom-center'` | `'bottom-right'` | 位置 |
| inset | `'sm' \| 'md' \| 'lg'` | `'md'` | 与屏幕边缘的间距 |
| expandable | `boolean` | `false` | 是否可展开子操作 |
| expanded | `boolean` | `false` | 是否展开，可用 `v-model:expanded` |
| local | `boolean` | `false` | 是否相对父级定位，默认固定在屏幕上 |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击按钮时触发，禁用时不触发 |
| expand-change | `expanded: boolean` | 展开或收起时触发 |
| update:expanded | `value: boolean` | 展开或收起时触发，用于 `v-model:expanded` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 展开后显示的子操作 |
