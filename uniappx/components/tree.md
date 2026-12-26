---
title: Tree 树
demo: pages/demo/display/tree
---

# Tree 树

`ms-tree` 是树形列表，可以展开和折叠节点，也可以用勾选框多选，父子节点的勾选可以联动。

勾选和展开的节点分别用 `v-model:value` 和 `v-model:folderIds` 绑定，组件自己不保存这两个状态。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础展开与折叠 -->
  <ms-tree
    v-model:folder-ids="basicFolders"
    v-model:selected-id="selectedNodeId"
    :list="treeList"
    :checkable="false"
    :filter-text="filterText"
    selectable
    @expand-change="onBasicExpand"
    @node-click="onNodeClick"
  />
  <!-- 勾选联动与结构化输出 -->
  <ms-tree
    ref="checkTreeRef"
    v-model:value="checkValue"
    v-model:folder-ids="checkFolders"
    :list="treeList"
    :parent-link="parentLink"
    :disabled-parent="disabledParent"
    checkable
    @change="onCheckChange"
    @node-click="onNodeClick"
  />
  <!-- 异步懒加载与失败重试 -->
  <ms-tree
    ref="asyncTreeRef"
    v-model:value="asyncValue"
    v-model:folder-ids="asyncFolders"
    :list="asyncList"
    :load-children="loadAsyncChildren"
    parent-link
    @load-error="onLoadError"
    @node-click="onNodeClick"
  />
</template>

<script setup lang="ts">
function treeNode(
  id: string,
  text: string,
  children: Record<string, any>[] | null = null,
  disabled: boolean = false,
): Record<string, any> {
  const node: Record<string, any> = { id: id, text: text, disabled: disabled }
  if (children != null) {
    node['children'] = children
  }
  return node
}

const asyncList = [
  { id: 'r1', text: '华东大区（展开 3 级懒加载）', hasChildren: true },
  { id: 'r2', text: '华南大区（首次模拟失败可重试）', hasChildren: true },
] as Record<string, any>[]

const asyncValue = ref<string[]>([])

const checkValue = ref<string[]>(['1-2-1'])

const disabledParent = ref<boolean>(false)

const filterText = ref<string>('')

const parentLink = ref<boolean>(true)

const treeList = [
  treeNode('1', '研发中心', [
    treeNode('1-1', '平台组', [treeNode('1-1-1', '构建工具'), treeNode('1-1-2', '发布系统')], true),
    treeNode('1-2', '应用组', [treeNode('1-2-1', '商城小程序'), treeNode('1-2-2', '管理后台')]),
  ]),
  treeNode('2', '市场中心', [
    treeNode('2-1', '品牌组', [treeNode('2-1-1', '活动策划'), treeNode('2-1-2', '内容运营')]),
    treeNode('2-2', '渠道拓展'),
  ]),
] as Record<string, any>[]

function onBasicExpand(ids: string[]) : void {
  console.log('onBasicExpand')
}

function onNodeClick(id: string) : void {
  console.log('onNodeClick')
}

function onCheckChange(ids: string[], detail?: Record<string, any>) : void {
  console.log('onCheckChange')
}

function onLoadError(payload: Record<string, any>) : void {
  console.log('onLoadError')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | 节点数据，每项默认含 `id` 和 `text`，可选 `children` 和 `disabled` |
| value | `string[]` | `[]` | 勾选节点的 id 列表，可用 `v-model:value` |
| folderIds | `string[]` | `[]` | 展开节点的 id 列表，可用 `v-model:folderIds`；列出深层节点时会同时展开它的各级父节点 |
| checkable | `boolean` | `true` | 是否显示勾选框 |
| parentLink | `boolean` | `false` | 父子节点是否联动：勾选父节点会勾选或取消全部子孙节点，父节点的状态随子节点变化 |
| disabledParent | `boolean` | `false` | 有子节点的节点是否不能勾选，仍然可以展开 |
| disabled | `boolean` | `false` | 是否禁用全部勾选框 |
| idKey | `string` | `'id'` | 节点 id 的字段名 |
| labelKey | `string` | `'text'` | 节点文字的字段名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `ids: string[]` | 勾选变化时触发，用于 `v-model:value` |
| update:folderIds | `ids: string[]` | 展开或折叠节点时触发，用于 `v-model:folderIds` |
| change | `ids: string[]` | 勾选变化时触发，`ids` 是全部勾选节点的 id |
| expand-change | `ids: string[]` | 展开或折叠节点时触发，`ids` 是全部展开节点的 id |
| node-click | `id: string` | 点击节点文字时触发，`id` 是该节点的 id |
