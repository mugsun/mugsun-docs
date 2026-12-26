---
title: Tree
demo: pages/demo/display/tree
---

# Tree

`ms-tree` is a tree list. Nodes expand and collapse, can be multi-selected with checkboxes, and parent and child checkboxes can be linked.

Bind the checked and expanded nodes with `v-model:value` and `v-model:folderIds`; the component keeps neither state itself.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | Nodes; by default each has `id` and `text`, plus optional `children` and `disabled` |
| value | `string[]` | `[]` | Ids of the checked nodes. Works with `v-model:value` |
| folderIds | `string[]` | `[]` | Ids of the expanded nodes. Works with `v-model:folderIds`; listing a deep node also expands its ancestors |
| checkable | `boolean` | `true` | Whether to show checkboxes |
| parentLink | `boolean` | `false` | Whether parents and children are linked: checking a parent checks or clears all its descendants, and a parent's state follows its children |
| disabledParent | `boolean` | `false` | Whether nodes with children cannot be checked; they can still be expanded |
| disabled | `boolean` | `false` | Whether to disable all checkboxes |
| idKey | `string` | `'id'` | Field name of the node id |
| labelKey | `string` | `'text'` | Field name of the node text |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:value | `ids: string[]` | Fires when the checked nodes change; used by `v-model:value` |
| update:folderIds | `ids: string[]` | Fires when a node is expanded or collapsed; used by `v-model:folderIds` |
| change | `ids: string[]` | Fires when the checked nodes change; `ids` lists every checked node |
| expand-change | `ids: string[]` | Fires when a node is expanded or collapsed; `ids` lists every expanded node |
| node-click | `id: string` | Fires when a node's text is tapped; `id` is that node's id |
