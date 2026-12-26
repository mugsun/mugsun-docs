---
title: Indexbar 索引
demo: pages/demo/nav/indexbar
---

# Indexbar 索引

`ms-indexbar` 是带侧边索引的分组列表，点击或拖动侧边的索引字符可以跳到对应分组。

当前索引用 `v-model:current` 绑定。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与跳转 -->
  <ms-indexbar
    ref="jumpBar"
    v-model:current="currentIndex"
    :items="cityItems"
    :height="280"
    @change="onBaseChange"
    @select="onBaseSelect"
    @click="onBaseClick"
  />
  <!-- 自定义索引 -->
  <ms-indexbar
    :items="customItems"
    :index-list="customKeys"
    :height="220"
    @select="onCustomSelect"
  />
  <!-- 禁用项与隐藏分组头 -->
  <ms-indexbar :items="disabledItems" :show-anchor="false" :show-tip="false" :height="180" @click="onDisabledClick" />
</template>

<script setup lang="ts">
const cityItems = [
  { index: 'B', label: '北京' } as Record<string, any>,
  { index: 'B', label: '保定' } as Record<string, any>,
  { index: 'C', label: '成都' } as Record<string, any>,
  { index: 'C', label: '长沙' } as Record<string, any>,
  { index: 'G', label: '广州' } as Record<string, any>,
  { index: 'G', label: '贵阳' } as Record<string, any>,
  { index: 'H', label: '杭州' } as Record<string, any>,
  { index: 'H', label: '合肥' } as Record<string, any>,
  { index: 'N', label: '南京' } as Record<string, any>,
  { index: 'S', label: '上海' } as Record<string, any>,
  { index: 'S', label: '苏州' } as Record<string, any>,
  { index: 'W', label: '武汉' } as Record<string, any>,
]

const currentIndex = ref('B')

const customItems = [
  { index: '热门', label: '北京' } as Record<string, any>,
  { index: '热门', label: '上海' } as Record<string, any>,
  { index: '华东', label: '杭州' } as Record<string, any>,
  { index: '华东', label: '南京' } as Record<string, any>,
  { index: '华南', label: '广州' } as Record<string, any>,
  { index: '西南', label: '成都' } as Record<string, any>,
]

const customKeys = [
  { key: '热门', label: '热' } as Record<string, any>,
  { key: '华东', label: '东' } as Record<string, any>,
  { key: '华南', label: '南' } as Record<string, any>,
  { key: '西南', label: '西' } as Record<string, any>,
]

const disabledItems = [
  { index: 'K', label: '昆明' } as Record<string, any>,
  { index: 'K', label: '停用城市', disabled: true } as Record<string, any>,
  { index: 'L', label: '兰州' } as Record<string, any>,
  { index: 'L', label: '洛阳', disabled: true } as Record<string, any>,
]

function onBaseChange(index: string): void {
  currentIndex.value = index
}

function onBaseSelect(index: string) : void {
  console.log('onBaseSelect')
}

function onBaseClick(payload: Record<string, any>) : void {
  console.log('onBaseClick')
}

function onCustomSelect(index: string) : void {
  console.log('onCustomSelect')
}

function onDisabledClick(payload: Record<string, any>) : void {
  console.log('onDisabledClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `UTSJSONObject[]` | `[]` | 列表数据，每项含 `index`（所属索引）、`label` 和可选的 `disabled`；`index` 相同的项归为一组 |
| current | `string` | `''` | 当前索引字符，留空时取第一组，可用 `v-model:current` |
| indexList | `UTSJSONObject[]` | `[]` | 侧边索引表，每项含 `key` 和 `label`；留空时从 `items` 推导 |
| height | `number` | `360` | 容器高度（px） |
| showTip | `boolean` | `true` | 拖动侧边索引时是否显示大字提示 |
| showAnchor | `boolean` | `true` | 是否显示分组标题 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `index: string` | 当前索引切换时触发，来源包括滚动列表、操作侧边索引和调用 `scrollToIndex` |
| select | `index: string` | 点击或拖动侧边索引时触发，`index` 是选中的索引字符 |
| click | `payload: UTSJSONObject` | 点击列表行时触发，`payload` 含 `index`、`label` 和 `rowIndex`；禁用的行不触发 |
| update:current | `value: string` | 当前索引切换时触发，用于 `v-model:current` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `scrollToIndex(index: string)` | 滚动到指定索引的分组 |
| `getCurrent(): string` | 返回当前索引字符 |
