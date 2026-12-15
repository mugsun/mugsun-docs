---
title: Graph
demo: pages/demo/media/graph
---

# Graph

`ms-graph` draws relationship graphs on a native canvas with tree, force-directed and layered layouts, without any third-party graph library.

This is an optional plugin. Install `uni_modules/ms-graph` separately; it depends on `ms-ui`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 树布局 -->
  <ms-graph
    layout="tree"
    :nodes="orgNodes"
    :edges="orgEdges"
    :height="320"
    @node-click="onNode"
    @ready="onGraphReady"
  />
  <!-- 力导向与层次 DAG -->
  <ms-graph layout="force" :nodes="serviceNodes" :edges="serviceEdges" :height="300" @node-click="onNode" />
  <ms-graph layout="dagre" :nodes="flowNodes" :edges="flowEdges" :height="320" :fit-view="true" @node-click="onNode" />
  <ms-graph layout="tree" :nodes="emptyNodes" :edges="emptyEdges" :height="96" />
</template>

<script setup lang="ts">
function n(id: string, label: string): Record<string, any> {
  const item: Record<string, any> = {}
  item['id'] = id
  item['label'] = label
  return item
}

const emptyEdges = ref([] as Record<string, any>[])

const emptyNodes = ref([] as Record<string, any>[])

const flowEdges = ref([
  e('draft', 'leader'),
  e('leader', 'budget'),
  e('budget', 'finance'),
  e('finance', 'legal'),
  e('finance', 'cfo'),
  e('legal', 'cfo'),
  e('cfo', 'pay'),
  e('pay', 'archive'),
] as Record<string, any>[])

const flowNodes = ref([
  n('draft', '提交申请'),
  n('leader', '直属主管'),
  n('budget', '预算校验'),
  n('finance', '财务初审'),
  n('legal', '法务会签'),
  n('cfo', 'CFO 审批'),
  n('pay', '出纳付款'),
  n('archive', '凭证归档'),
] as Record<string, any>[])

const orgEdges = ref(buildOrgEdgesV1())

const orgNodes = ref(buildOrgV1())

const serviceEdges = ref([
  e('gateway', 'auth'),
  e('gateway', 'user'),
  e('gateway', 'order'),
  e('auth', 'user'),
  e('order', 'inventory'),
  e('order', 'pay'),
  e('pay', 'notify'),
  e('user', 'notify'),
  e('pay', 'log'),
] as Record<string, any>[])

const serviceNodes = ref([
  n('gateway', '网关'),
  n('auth', '认证'),
  n('user', '用户'),
  n('order', '订单'),
  n('pay', '支付'),
  n('inventory', '库存'),
  n('notify', '消息'),
  n('log', '日志'),
] as Record<string, any>[])

function onNode(payload: Record<string, any>) : void {
  console.log('onNode')
}

function onGraphReady(_payload: Record<string, any>): void {}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| layout | `string` | `'tree'` | Layout: tree / force (force-directed) / dagre (layered) |
| nodes | `UTSJSONObject[]` | `[]` | Nodes, each with `id` and `label` |
| edges | `UTSJSONObject[]` | `[]` | Edges, each with `source` and `target` holding node `id` values |
| height | `number` | `320` | Canvas height (px) |
| fitView | `boolean` | `true` | Whether to fit all nodes into view after layout |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| node-click | `payload: UTSJSONObject` | Fires when a node is tapped; `payload` has `index`, `id` and `label` |
| ready | `payload: UTSJSONObject` | Fires after each draw completes; `payload` has the node count `nodes` and the edge count `edges` |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `redraw()` | Redraws the graph |
| `fit()` | Lays the graph out again and resets pan and zoom |
