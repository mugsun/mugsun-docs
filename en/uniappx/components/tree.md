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
    :list="treeList"
    :checkable="false"
    @expand-change="onBasicExpand"
    @node-click="onNodeClick"
  />
  <!-- 勾选与父子联动 -->
  <ms-tree
    v-model:value="checkValue"
    v-model:folder-ids="checkFolders"
    :list="treeList"
    :parent-link="parentLink"
    :disabled-parent="disabledParent"
    checkable
    @change="onCheckChange"
    @node-click="onNodeClick"
  />
  <!-- 自定义字段与整树禁用 -->
  <ms-tree
    v-model:folder-ids="customFolders"
    :list="customKeyList"
    :checkable="false"
    id-key="key"
    label-key="name"
    @node-click="onNodeClick"
  />
  <ms-tree
    v-model:folder-ids="disabledFolders"
    :list="treeList"
    :value="disabledChecked"
    disabled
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

const checkValue = ref(['1-2-1'] as string[])

const customKeyList = [
  {
    key: 'a',
    name: '文档目录',
    children: [
      { key: 'a-1', name: '快速上手' } as Record<string, any>,
      { key: 'a-2', name: '设计规范' } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
] as Record<string, any>[]

const disabledChecked = ref(['1-2-1'] as string[])

const disabledParent = ref(false)

const parentLink = ref(true)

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

function onCheckChange(ids: string[]) : void {
  console.log('onCheckChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `UTSJSONObject[]` | `[]` | Nodes; by default each has `id` and `text`, plus optional `children` and `disabled` |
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
