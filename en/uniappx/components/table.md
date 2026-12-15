---
title: Table
demo: pages/demo/display/table
---

# Table

`ms-table` is a lightweight mobile table. It scrolls horizontally when there are many columns and supports striped rows, column sorting and row selection.

Tapping a sortable header sorts the current data inside the component. Bind the selected rows with `v-model:selectedKeys`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与边框斑马纹 -->
  <ms-table
    :columns="baseColumns"
    :data="baseData"
    stripe
    bordered
    @cell-click="onCellClick"
  />
  <!-- 多列横向滚动 -->
  <ms-table :columns="scrollColumns" :data="scrollData" @cell-click="onCellClick" />
  <!-- 排序与行勾选 -->
  <ms-table
    v-model:selected-keys="selectedKeys"
    v-model:sort-key="sortKey"
    v-model:sort-order="sortOrder"
    :columns="sortColumns"
    :data="sortData"
    selectable
    @sort-change="onSortChange"
    @selection-change="onSelectionChange"
    @cell-click="onCellClick"
  />
  <!-- 空态 -->
  <ms-table :columns="baseColumns" :data="emptyData" empty-text="暂无表格数据" />
</template>

<script setup lang="ts">
const baseColumns = [
  { key: 'name', title: '姓名', width: 96 },
  { key: 'role', title: '角色', width: 112 },
  { key: 'city', title: '城市', width: 96 },
] as Record<string, any>[]

const baseData = [
  { id: '1', name: '成员 A', role: '产品', city: '上海' },
  { id: '2', name: '成员 B', role: '设计', city: '北京' },
  { id: '3', name: '成员 C', role: '研发', city: '杭州' },
  { id: '4', name: '成员 D', role: '测试', city: '深圳' },
] as Record<string, any>[]

const emptyData = [] as Record<string, any>[]

const scrollColumns = [
  { key: 'name', title: '姓名', width: 88 },
  { key: 'dept', title: '部门', width: 108 },
  { key: 'role', title: '岗位', width: 96 },
  { key: 'city', title: '城市', width: 88 },
  { key: 'phone', title: '手机', width: 120 },
  { key: 'mail', title: '邮箱', width: 168 },
] as Record<string, any>[]

const scrollData = [
  {
    id: 's1',
    name: '成员 A',
    dept: '产品中心',
    role: '经理',
    city: '上海',
    phone: '13800001111',
    mail: 'zhang@example.com',
  },
  {
    id: 's2',
    name: '成员 B',
    dept: '设计组',
    role: '主设',
    city: '北京',
    phone: '13800002222',
    mail: 'li@example.com',
  },
] as Record<string, any>[]

const sortColumns = [
  { key: 'name', title: '姓名', width: 92, sortable: true },
  { key: 'score', title: '分数', width: 88, sortable: true },
  { key: 'date', title: '日期', width: 112, sortable: true },
] as Record<string, any>[]

const sortData = [
  { id: 'p1', name: '周七', score: '88', date: '2026-03-02' },
  { id: 'p2', name: '吴八', score: '95', date: '2026-03-10' },
  { id: 'p3', name: '郑九', score: '76', date: '2026-03-05' },
] as Record<string, any>[]

function onCellClick(rowKey: string, columnKey: string) : void {
  console.log('onCellClick')
}

function onSortChange(key: string, order: string) : void {
  console.log('onSortChange')
}

function onSelectionChange(keys: string[]) : void {
  console.log('onSelectionChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| columns | `UTSJSONObject[]` | `[]` | Columns; each item has `key` and `title`, plus optional `width` and `sortable` |
| data | `UTSJSONObject[]` | `[]` | Rows; each row is an object read by the column `key` |
| rowKey | `string` | `'id'` | Field that uniquely identifies a row |
| stripe | `boolean` | `false` | Whether striped |
| bordered | `boolean` | `false` | Whether to show border |
| showHeader | `boolean` | `true` | Whether to show the header |
| emptyText | `string` | `'暂无数据'` | Text shown when there is no data; the default is Chinese for "No data" |
| selectable | `boolean` | `false` | Whether to show the selection column |
| selectedKeys | `string[]` | `[]` | Keys of the selected rows. Works with `v-model:selectedKeys` |
| sortKey | `string` | `''` | Column currently sorted by; an empty string means unsorted. Works with `v-model:sortKey` |
| sortOrder | `string` | `'none'` | Sort order: none / asc / desc. Works with `v-model:sortOrder` |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| cell-click | `rowKey: string, columnKey: string` | Fires when a cell is tapped, with the row key and the column key |
| sort-change | `key: string, order: string` | Fires when a sortable header is tapped; the order cycles through ascending, descending and none |
| selection-change | `keys: string[]` | Fires when the selection changes; `keys` holds the keys of all selected rows |
| update:selectedKeys | `keys: string[]` | Fires when the selection changes; used by `v-model:selectedKeys` |
| update:sortKey | `key: string` | Fires when the sort column changes; used by `v-model:sortKey` |
| update:sortOrder | `order: string` | Fires when the sort order changes; used by `v-model:sortOrder` |

## Slots

| Slot | Description |
| --- | --- |
| empty | Custom content when there is no data; `emptyText` by default |
