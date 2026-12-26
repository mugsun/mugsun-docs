---
title: Table 表格
demo: pages/demo/display/table
---

# Table 表格

`ms-table` 是面向移动端的轻量表格，列多时可以横向滚动，支持斑马纹、列排序和行勾选。

点击可排序的表头，组件会对当前数据排序。勾选的行用 `v-model:selectedKeys` 绑定。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| columns | `UTSJSONObject[]` | `[]` | 列配置，每项含 `key` 和 `title`，可选 `width` 和 `sortable` |
| data | `UTSJSONObject[]` | `[]` | 数据，每行是一个对象，按列的 `key` 取值 |
| rowKey | `string` | `'id'` | 行的唯一标识字段名 |
| stripe | `boolean` | `false` | 是否斑马纹 |
| bordered | `boolean` | `false` | 是否显示边框 |
| showHeader | `boolean` | `true` | 是否显示表头 |
| emptyText | `string` | `'暂无数据'` | 没有数据时的提示文字 |
| selectable | `boolean` | `false` | 是否显示勾选列 |
| selectedKeys | `string[]` | `[]` | 勾选行的 key 列表，可用 `v-model:selectedKeys` |
| sortKey | `string` | `''` | 当前排序的列，空字符串表示不排序，可用 `v-model:sortKey` |
| sortOrder | `string` | `'none'` | 排序方向：none / asc / desc，可用 `v-model:sortOrder` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| cell-click | `rowKey: string, columnKey: string` | 点击单元格时触发，参数是行的 key 和列的 key |
| sort-change | `key: string, order: string` | 点击可排序的表头时触发，排序方向依次为升序、降序和不排序 |
| selection-change | `keys: string[]` | 勾选变化时触发，`keys` 是全部勾选行的 key |
| update:selectedKeys | `keys: string[]` | 勾选变化时触发，用于 `v-model:selectedKeys` |
| update:sortKey | `key: string` | 排序列变化时触发，用于 `v-model:sortKey` |
| update:sortOrder | `order: string` | 排序方向变化时触发，用于 `v-model:sortOrder` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| empty | 自定义没有数据时的内容，默认显示 `emptyText` |
