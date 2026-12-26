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
    :height="240"
    @change="onBaseChange"
  >
    <text>{{ baseTitle }}</text>
    <text>当前处于「{{ baseTitle }}」分类内容区，点击左侧导航切换。</text>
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
    <text>禁用项不可点击，状态态样自动降对比。</text>
  </ms-sidebar>
</template>

<script setup lang="ts">
const badgeIndex = ref(0)

const badgeItems = [
  { label: '推荐', icon: 'home-3-line', badge: 'Hot' } as Record<string, any>,
  { label: '消息', icon: 'megaphone-line', count: 6 } as Record<string, any>,
  { label: '动态', icon: 'search-line', dot: true } as Record<string, any>,
  { label: '我的', icon: 'user-3-fill' } as Record<string, any>,
] as Record<string, any>[]

const baseIndex = ref(0)

const baseItems = [
  { label: '选项一' } as Record<string, any>,
  { label: '选项二' } as Record<string, any>,
  { label: '选项三' } as Record<string, any>,
  { label: '选项四' } as Record<string, any>,
] as Record<string, any>[]

const disabledIndex = ref(0)

const disabledItems = [
  { label: '可选一' } as Record<string, any>,
  { label: '已停用', disabled: true } as Record<string, any>,
  { label: '可选二' } as Record<string, any>,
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
| items | `UTSJSONObject[]` | `[]` | 分类列表，每项含 `label`，可选 `icon` / `count` / `badge` / `dot` / `disabled` |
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
