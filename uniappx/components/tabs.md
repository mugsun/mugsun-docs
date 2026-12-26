---
title: Tabs 选项卡
demo: pages/demo/nav/tabs
---

# Tabs 选项卡

同页分组内容切换组件，支持 `line` / `tag` / `card` 三种风格、横向滚动、图标与徽标。

## 基础与滚动

通过 `v-model:value` 绑定当前选中下标；选项较多时设置 `:space-evenly="false"` 开启横向滚动。

```vue
<template>
  <ms-tabs v-model:value="active" :items="items" />
  <ms-tabs v-model:value="channel" :items="channels" :space-evenly="false" />
</template>

<script setup lang="ts">
const active = ref(0)
const channel = ref(0)

const items = [
  { label: '选项一' },
  { label: '选项二' },
  { label: '选项三' },
] as Record<string, any>[]

const channels = [
  { label: '推荐' },
  { label: '热门' },
  { label: '新品' },
  { label: '服饰' },
  { label: '数码' },
  { label: '家电' },
] as Record<string, any>[]
</script>
```

## 图标、徽标与内容区

每项支持配置 `icon`、`dot`、`count`、`badge` 与 `content`，开启 `show-content` 后同步渲染面板区域。

```vue
<template>
  <ms-tabs v-model:value="tab" :items="richItems" show-content />
</template>

<script setup lang="ts">
const tab = ref(0)

const richItems = [
  { label: '首页', icon: 'home-3-line', content: '首页内容' },
  { label: '消息', dot: true, content: '未读消息列表' },
  { label: '通知', count: 8, content: '系统通知记录' },
] as Record<string, any>[]
</script>
```

## 主题、尺寸与禁用

支持 `tag` / `card` 风格、`size="lg"`、隐藏下划线及单项 `disabled`。

```vue
<template>
  <ms-tabs v-model:value="tagIdx" :items="items" theme="tag" />
  <ms-tabs v-model:value="cardIdx" :items="items" theme="card" />
  <ms-tabs v-model:value="disabledIdx" :items="disabledItems" size="lg" />
</template>

<script setup lang="ts">
const tagIdx = ref(0)
const cardIdx = ref(0)
const disabledIdx = ref(0)

const items = [
  { label: '选项一' },
  { label: '选项二' },
  { label: '选项三' },
] as Record<string, any>[]

const disabledItems = [
  { label: '可选一' },
  { label: '可选二' },
  { label: '禁用', disabled: true },
] as Record<string, any>[]
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `number` | `0` | 选中项下标，支持 `v-model:value` |
| items | `Record<string, any>[]` | `[]` | 选项卡列表，项支持 `label` / `icon` / `count` / `badge` / `dot` / `disabled` / `content` |
| theme | `'line' \| 'tag' \| 'card'` | `'line'` | 外观风格 |
| size | `'md' \| 'lg'` | `'md'` | 高度尺寸 |
| spaceEvenly | `boolean` | `true` | 是否均分宽度；`false` 按内容宽横向滚动 |
| showLine | `boolean` | `true` | `line` 风格下是否显示激活下划线 |
| showContent | `boolean` | `false` | 是否渲染下方内容区 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `(index: number)` | 选中项变更，用于 `v-model:value` |
| change | `(index: number)` | 选中项切换时触发 |
| click | `(index: number)` | 点击任意未禁用项时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义内容区（`showContent` 为 `true` 时生效，默认渲染当前项 `content`） |
