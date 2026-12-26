---
title: Sidebar 侧栏
demo: pages/demo/nav/sidebar
---

# Sidebar 侧栏

`ms-sidebar` 是侧边分类导航，左侧是由 `items` 生成的分类列表，右侧是默认插槽里的内容。

当前项的下标用 `v-model:value` 绑定。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-sidebar
    v-model:value="baseIndex"
    :items="baseItems"
    @change="onBaseChange"
  >
    <text>{{ baseTitle }}</text>
    <text>{{ baseDesc }}</text>
  </ms-sidebar>
  <!-- 图标与徽标 -->
  <ms-sidebar
    v-model:value="badgeIndex"
    :items="badgeItems"
    :height="240"
    @change="onBadgeChange"
  >
    <text>{{ badgeTitle }}</text>
    <text>支持前置图标、数字计数、文字标签与红点提醒。</text>
  </ms-sidebar>
  <!-- 含禁用项 -->
  <ms-sidebar
    v-model:value="disabledIndex"
    :items="disabledItems"
    :height="200"
    @change="onDisabledChange"
  >
    <text>{{ disabledTitle }}</text>
    <text>禁用项不可点击，状态样式自动降对比。</text>
  </ms-sidebar>
</template>

<script setup lang="ts">
const badgeIndex = ref(0)

const badgeItems = [
  { label: '推荐', icon: 'home', activeIcon: 'home-fill', badge: 'Hot' } as Record<string, any>,
  { label: '消息', icon: 'megaphone', activeIcon: 'megaphone-fill', count: 6 } as Record<string, any>,
  { label: '动态', icon: 'compass', activeIcon: 'compass-fill', dot: true } as Record<string, any>,
  { label: '我的', icon: 'person', activeIcon: 'person-fill' } as Record<string, any>,
] as Record<string, any>[]

const baseIndex = ref(0)

const baseItems = [
  { label: '精选推荐' } as Record<string, any>,
  { label: '数码影音' } as Record<string, any>,
  { label: '家居生活' } as Record<string, any>,
  { label: '户外出行' } as Record<string, any>,
] as Record<string, any>[]

const disabledIndex = ref(0)

const disabledItems = [
  { label: '常用分类' } as Record<string, any>,
  { label: '已停用', disabled: true } as Record<string, any>,
  { label: '拓展配件' } as Record<string, any>,
] as Record<string, any>[]

function onBaseChange(index: number) : void {
  console.log('onBaseChange')
}

function onBadgeChange(index: number) : void {
  console.log('onBadgeChange')
}

function onDisabledChange(index: number) : void {
  console.log('onDisabledChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `number` | `0` | 选中项的下标，可用 `v-model:value` |
| items | `Record<string, any>[]` | `[]` | 分类列表，每项含 `label`，可选 `icon` / `count` / `badge` / `dot` / `disabled` |
| height | `number` | `320` | 组件高度（px） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `index: number` | 选中项变化时触发，`index` 是新选中项的下标 |
| click | `index: number` | 点击任意未禁用的项时触发，包括当前项 |
| update:value | `index: number` | 选中项变化时触发，用于 `v-model:value` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 右侧内容区 |
