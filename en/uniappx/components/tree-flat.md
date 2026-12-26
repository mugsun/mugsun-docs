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
  <!-- 手势缩放平移与视图控制 -->
  <ms-tree-flat
    ref="interactRef"
    :list="showEmpty ? emptyList : largeTree"
    line-type="curve"
    :height="280"
    :pannable="interactEnabled"
    :zoomable="interactEnabled"
    :show-controls="true"
    :min-scale="0.3"
    :max-scale="2.5"
    @node-click="onNode"
    @scale-change="onScaleChange"
  />
  <!-- 默认零配置视图 -->
  <ms-tree-flat :list="tree" />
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

const emptyList = ref<Record<string, any>[]>([])

const interactEnabled = ref<boolean>(true)

const largeTree = ref<Record<string, any>[]>([
  node('应用架构', [
    node('界面层', [
      node('导航栏', leafNone),
      node('表单套件', [node('校验规则', leafNone), node('日期选择', leafNone)] as Record<string, any>[]),
      node('数据视图', [node('表格', leafNone), node('瀑布流', leafNone), node('虚拟列表', leafNone)] as Record<string, any>[]),
    ] as Record<string, any>[]),
    node('能力层', [
      node('主题令牌', [node('亮色变量', leafNone), node('暗色变量', leafNone)] as Record<string, any>[]),
      node('图标仓库', leafNone),
    ] as Record<string, any>[]),
    node('发布链路', [node('静态扫描', leafNone), node('多端编译', leafNone)] as Record<string, any>[]),
  ] as Record<string, any>[]),
])

const lineType = ref<string>('curve')

const showEmpty = ref<boolean>(false)

const small = ref<Record<string, any>[]>([
  node('跨端适配', [node('Web', leafNone), node('小程序', leafNone), node('iOS', leafNone)] as Record<string, any>[]),
])

const tree = ref<Record<string, any>[]>([
  node('组件库', [
    node('基础', [node('按钮', leafNone), node('图标', leafNone), node('文本', leafNone)] as Record<string, any>[]),
    node('表单', [node('输入框', leafNone), node('选择器', leafNone)] as Record<string, any>[]),
    node('展示', [node('表格', leafNone), node('树形', leafNone), node('词云', leafNone)] as Record<string, any>[]),
  ] as Record<string, any>[]),
])

function onNode(payload: Record<string, any>) : void {
  console.log('onNode')
}

function onChange(payload: Record<string, any>) : void {
  console.log('onChange')
}

function onScaleChange(payload: Record<string, any>) : void {
  console.log('onScaleChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | Nodes; each has `title`, plus optional `children` and `opened` |
| height | `number` | `320` | Height (px) |
| direction | `string` | `'horizontal'` | Layout direction: horizontal / vertical |
| lineType | `string` | `'straight'` | Link style: straight (angled lines) / curve |
| fontSize | `number` | `13` | Font size of the node text (px) |
| collapsible | `boolean` | `true` | Whether tapping a parent node expands or collapses it |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| node-click | `payload: Record<string, any>` | Fires when a node is tapped; `payload` has `title` / `depth` / `hasChildren` / `opened`, where `opened` is the state after the tap |
| change | `payload: Record<string, any>` | Fires after each draw; `payload` has `visible` (nodes currently shown) and `total` (all nodes) |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Redraws the tree |
| `toggleFirst()` | Expands or collapses the first node that has children |
