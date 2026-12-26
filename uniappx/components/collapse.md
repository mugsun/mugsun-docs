---
title: Collapse 折叠
demo: pages/demo/display/collapse
---

# Collapse 折叠

将内容按分组收起与展开，支持多面板展开、手风琴互斥模式与卡片外观。

## 基础与手风琴

通过 `items` 驱动面板列表，支持 `v-model:value` 受控展开；开启 `accordion` 每次仅展开一项。

```vue
<template>
  <ms-collapse v-model:value="expanded" :items="items" />
  <ms-collapse v-model:value="single" :items="items" accordion />
</template>

<script setup lang="ts">
const expanded = ref<number[]>([0])
const single = ref<number[]>([0])

const items = [
  { label: '面板一', content: '展开后高度自然增长，收起后仅保留标题行。' },
  { label: '面板二', content: '支持多面板同时展开或开启手风琴互斥。' },
] as Record<string, any>[]
</script>
```

## 图标、说明与卡片风格

项上可配置 `icon` 与右侧 `note`，设置 `theme="card"` 切换为独立卡片分组，`:expand-icon="false"` 隐藏箭头。

```vue
<template>
  <ms-collapse v-model:value="cardVal" :items="cardItems" theme="card" />
</template>

<script setup lang="ts">
const cardVal = ref<number[]>([0])

const cardItems = [
  { label: '常见问题', icon: 'information-line', note: '必看', content: '卡片风格自带独立圆角与描边。' },
  { label: '使用说明', note: '展开', content: '可通过 default-expand-all 默认全部展开。' },
  { label: '停用项', content: '不可点击展开', disabled: true },
] as Record<string, any>[]
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | 面板数据，每项支持 `label` / `content` / `note` / `icon` / `disabled` |
| value | `number[]` | `[]` | 展开项下标数组，支持 `v-model:value` |
| accordion | `boolean` | `false` | 手风琴模式（每次仅展开一项） |
| theme | `'default' \| 'card'` | `'default'` | 风格：`default` 通栏 / `card` 卡片 |
| expandIcon | `boolean` | `true` | 是否显示右侧展开箭头 |
| disabled | `boolean` | `false` | 是否整体禁用 |
| defaultExpandAll | `boolean` | `false` | 初始全部展开（未传 `value` 时生效） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `(values: number[])` | 展开项变化，用于 `v-model:value` |
| change | `(values: number[])` | 展开项变化时触发 |
| click | `(index: number)` | 点击面板标题时触发（禁用项不触发） |

## 方法

通过组件 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getExpanded(): number[]` | 获取当前展开项下标数组 |
