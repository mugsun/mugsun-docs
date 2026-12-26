---
title: Graph 关系图
demo: pages/demo/media/graph
---

# Graph 关系图

`ms-graph` 用原生 canvas 画关系图，提供树形、力导向和分层三种布局，不依赖第三方图形库。

这是可选插件，需要单独安装 `uni_modules/ms-graph`，并依赖 `ms-ui`。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 树布局 -->
  <ms-graph
    ref="orgGraph"
    :nodes="orgNodes"
    :edges="orgEdges"
    @node-click="onNode"
    @ready="onGraphReady"
  />
  <!-- 力导向与层次 DAG -->
  <ms-graph layout="force" :nodes="serviceNodes" :edges="serviceEdges" :height="300" @node-click="onNode" />
  <ms-graph layout="dagre" :nodes="flowNodes" :edges="flowEdges" :height="320" :fit-view="true" @node-click="onNode" />
  <ms-graph layout="tree" :nodes="emptyNodes" :edges="emptyEdges" :height="96" />
</template>

<script setup lang="ts">
function buildOrgEdgesV1(): Record<string, any>[] {
  return [
    e('ceo', 'product'),
    e('ceo', 'tech'),
    e('ceo', 'ops'),
    e('product', 'design'),
    e('product', 'research'),
    e('tech', 'client'),
    e('tech', 'server'),
    e('ops', 'growth'),
  ] as Record<string, any>[]
}

function buildOrgV1(): Record<string, any>[] {
  return [
    n('ceo', 'CEO'),
    n('product', '产品'),
    n('tech', '研发'),
    n('ops', '运营'),
    n('design', '设计'),
    n('research', '用研'),
    n('client', '客户端'),
    n('server', '服务端'),
    n('growth', '增长'),
  ] as Record<string, any>[]
}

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| layout | `string` | `'tree'` | 布局：tree 树形 / force 力导向 / dagre 分层 |
| nodes | `Record<string, any>[]` | `[]` | 节点列表，每项含 `id` 和 `label` |
| edges | `Record<string, any>[]` | `[]` | 连线列表，每项含 `source` 和 `target`，值为节点的 `id` |
| height | `number` | `320` | 画布高度（px） |
| fitView | `boolean` | `true` | 布局完成后是否自动缩放到能看到全部节点 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| node-click | `payload: Record<string, any>` | 点击节点时触发，`payload` 含 `index`、`id` 和 `label` |
| ready | `payload: Record<string, any>` | 每次绘制完成后触发，`payload` 含节点数 `nodes` 和连线数 `edges` |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `redraw()` | 重新绘制 |
| `fit()` | 重新布局并复位平移和缩放 |
