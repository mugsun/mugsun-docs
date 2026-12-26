---
title: Tree Flat 思维导图
demo: pages/demo/display/tree-flat
---

# Tree Flat 思维导图

`ms-tree-flat` 以平面树或思维导图的形式展示数据，用 canvas 绘制节点和连线，点击父节点可展开或收起。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | 节点数据，每项含 `title`，可选 `children` 和 `opened` |
| height | `number` | `320` | 高度（px） |
| direction | `string` | `'horizontal'` | 展开方向：horizontal 横向 / vertical 纵向 |
| lineType | `string` | `'straight'` | 连线样式：straight 折线 / curve 曲线 |
| fontSize | `number` | `13` | 节点文字的字号（px） |
| collapsible | `boolean` | `true` | 点击父节点时是否展开或收起 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| node-click | `payload: Record<string, any>` | 点击节点时触发，`payload` 含 `title` / `depth` / `hasChildren` / `opened`，其中 `opened` 是点击后的状态 |
| change | `payload: Record<string, any>` | 每次绘制完成后触发，`payload` 含 `visible`（显示中的节点数）和 `total`（节点总数） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `redraw()` | 重新绘制 |
| `toggleFirst()` | 展开或收起第一个有子节点的节点 |
