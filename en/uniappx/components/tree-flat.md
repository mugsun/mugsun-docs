---
title: Tree Flat
demo: pages/demo/display/tree-flat
---

# Tree Flat

`ms-tree-flat` shows data as a flat tree or mind map, drawing nodes and links on a canvas. Tap a parent node to expand or collapse it.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 横向与折叠交互 -->
  <ms-tree-flat ref="mainRef" :list="tree" :line-type="lineType" @node-click="onNode" @change="onChange" />
  <!-- 纵向布局 -->
  <ms-tree-flat :list="small" direction="vertical" line-type="curve" :height="220" />
</template>

<script setup lang="ts">
const leafNone: Record<string, any>[] = []

function node(title: string, kids: Record<string, any>[], opened: boolean = true): Record<string, any> {
  const row: Record<string, any> = {}
  row['title'] = title
  if (kids.length > 0) {
    row['children'] = kids
    row['opened'] = opened
  }
  return row
}

const lineType = ref('curve')

const small = ref([
  node('跨端适配', [node('Web', leafNone), node('小程序', leafNone), node('iOS', leafNone)] as Record<string, any>[]),
] as Record<string, any>[])

const tree = ref([
  node('组件库', [
    node('基础', [node('按钮', leafNone), node('图标', leafNone), node('文本', leafNone)] as Record<string, any>[]),
    node('表单', [node('输入框', leafNone), node('选择器', leafNone)] as Record<string, any>[]),
    node('展示', [node('表格', leafNone), node('树形', leafNone), node('词云', leafNone)] as Record<string, any>[]),
  ] as Record<string, any>[]),
] as Record<string, any>[])

function onNode(payload: Record<string, any>) : void {
  console.log('onNode')
}

function onChange(payload: Record<string, any>) : void {
  console.log('onChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `UTSJSONObject[]` | `[]` | Nodes; each has `title`, plus optional `children` and `opened` |
| height | `number` | `320` | Height (px) |
| direction | `string` | `'horizontal'` | Layout direction: horizontal / vertical |
| lineType | `string` | `'straight'` | Link style: straight (angled lines) / curve |
| fontSize | `number` | `13` | Font size of the node text (px) |
| collapsible | `boolean` | `true` | Whether tapping a parent node expands or collapses it |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| node-click | `payload: UTSJSONObject` | Fires when a node is tapped; `payload` has `title` / `depth` / `hasChildren` / `opened`, where `opened` is the state after the tap |
| change | `payload: UTSJSONObject` | Fires after each draw; `payload` has `visible` (nodes currently shown) and `total` (all nodes) |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Redraws the tree |
| `toggleFirst()` | Expands or collapses the first node that has children |
