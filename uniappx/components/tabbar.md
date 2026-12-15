---
title: Tabbar 底栏
demo: pages/demo/nav/tabbar
---

# Tabbar 底栏

页面底部一级导航栏，支持文字、图标、角标徽标、弱选中风格与悬浮胶囊形态。

默认固定于页面底部，配合 `placeholder` 可自动在文档流中留出等高占位。

## 基础用法

通过 `items` 配置导航项，`v-model:value` 双向绑定当前选中下标。

```vue
<template>
  <ms-tabbar v-model:value="active" :items="items" placeholder />
</template>

<script setup lang="ts">
const active = ref(0)

const items = [
  { label: '首页', icon: 'home-3-line' },
  { label: '发现', icon: 'search-line' },
  { label: '消息', icon: 'megaphone-line' },
  { label: '我的', icon: 'user-3-fill' },
] as Record<string, any>[]
</script>
```

## 徽标与禁用项

每项支持 `count`（数字）、`dot`（红点）、`badge`（文字标签）与 `disabled`。

```vue
<template>
  <ms-tabbar v-model:value="active" :items="items" :fixed="false" />
</template>

<script setup lang="ts">
const active = ref(0)

const items = [
  { label: '首页', icon: 'home-3-line', count: 16 },
  { label: '发现', icon: 'search-line', dot: true },
  { label: '消息', icon: 'megaphone-line', badge: 'New' },
  { label: '停用', icon: 'user-3-fill', disabled: true },
] as Record<string, any>[]
</script>
```

## 弱选中、分隔线与悬浮胶囊

设置 `theme="tag"` 使用中性加粗选中态，`split` 显示项间分隔线，`shape="round"` 切换为悬浮胶囊底栏。

```vue
<template>
  <ms-tabbar v-model:value="a" :items="items" theme="tag" :fixed="false" />
  <ms-tabbar v-model:value="b" :items="items" split :fixed="false" />
  <ms-tabbar v-model:value="c" :items="iconOnly" shape="round" :fixed="false" />
</template>

<script setup lang="ts">
const a = ref(1)
const b = ref(0)
const c = ref(0)

const items = [
  { label: '首页', icon: 'home-3-line' },
  { label: '发现', icon: 'search-line' },
  { label: '我的', icon: 'user-3-fill' },
] as Record<string, any>[]

const iconOnly = [
  { icon: 'home-3-line' },
  { icon: 'search-line' },
  { icon: 'megaphone-line' },
  { icon: 'user-3-fill' },
] as Record<string, any>[]
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `number` | `0` | 选中项下标，支持 `v-model:value` |
| items | `Record<string, any>[]` | `[]` | 导航项列表，项支持 `label` / `icon` / `count` / `badge` / `dot` / `disabled` |
| theme | `'normal' \| 'tag'` | `'normal'` | 选中风格：`normal` 主色 / `tag` 弱选中 |
| shape | `'normal' \| 'round'` | `'normal'` | 形态：`normal` 通栏 / `round` 悬浮胶囊 |
| bordered | `boolean` | `true` | 是否显示顶部边框 |
| split | `boolean` | `false` | 导航项之间是否显示竖向分隔线 |
| fixed | `boolean` | `true` | 是否固定在页面底部 |
| placeholder | `boolean` | `false` | `fixed` 时是否在文档流占位 |
| safeAreaInsetBottom | `boolean` | `true` | 是否预留底部安全区 |
| zIndex | `number` | `400` | 层级 `z-index` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `(index: number)` | 选中项变化，用于 `v-model:value` |
| change | `(index: number)` | 选中项变化时触发 |
