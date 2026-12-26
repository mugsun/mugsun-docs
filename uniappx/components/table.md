---
title: Table 表格
demo: pages/demo/display/table
---

# Table 表格

面向移动端的结构化数据表格，支持左右冻结列、固定表头、60 行以上自动窗口化、排序、行勾选与底部汇总行。

需要多列数值对照、审批明细或合计栏时用 `ms-table`；纯单列超长列表推荐 [Virtual List 虚拟列表](./virtual-list)。

## 基础用法

右侧手机框直接运行以下示例，涵盖基础表格、排序、行级禁用勾选（`checkable: false`）与多列横向滚动：

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认与竖线斑马纹 -->
  <ms-table
    :columns="baseColumns"
    :data="baseData"
    @cell-click="onCellClick"
  />
  <!-- 排序与行级禁用勾选 -->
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
  <!-- 竖线与斑马纹 -->
  <ms-table
    :columns="baseColumns"
    :data="baseData"
    stripe
    bordered
    @cell-click="onCellClick"
  />
  <!-- 多列横向滚动 -->
  <ms-table
    :columns="scrollColumns"
    :data="scrollData"
    :show-scrollbar="true"
    @cell-click="onCellClick"
  />
</template>

<script setup lang="ts">
const baseColumns = [
  { key: 'name', title: '姓名', width: 88 },
  { key: 'role', title: '角色', width: 100 },
  { key: 'city', title: '城市', width: 84, align: 'right' },
] as Record<string, any>[]

const baseData = [
  { id: '1', name: '成员 A', role: '产品', city: '上海' },
  { id: '2', name: '成员 B', role: '设计', city: '北京' },
  { id: '3', name: '成员 C', role: '研发', city: '杭州' },
  { id: '4', name: '成员 D', role: '测试', city: '深圳' },
] as Record<string, any>[]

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
  { key: 'name', title: '姓名', width: 112, sortable: true },
  { key: 'score', title: '分数', width: 68, sortable: true, align: 'right' },
  { key: 'date', title: '日期', width: 100, sortable: true, align: 'right' },
] as Record<string, any>[]

const sortData = [
  { id: 'p1', name: '周七', score: '88', date: '2026-03-02' },
  { id: 'p2', name: '吴八 · 锁定', score: '95', date: '2026-03-10', checkable: false },
  { id: 'p3', name: '郑九', score: '76', date: '2026-03-05' },
  { id: 'p4', name: '钱十', score: '91', date: '2026-03-08' },
  { id: 'p5', name: '孙十一 · 禁选', score: '64', date: '2026-03-11', checkable: false },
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

## 冻结列、固定表头、汇总行与自定义单元格

列定义加 `fixed` 冻结首尾列，配 `:max-height="260"` 固定表头并窗口化，用 `#cell` 渲染标签或按钮：

```vue
<template>
  <ms-table
    :columns="columns"
    :data="rows"
    :max-height="260"
    show-summary
    summary-text="合计"
    @scrolltolower="onLoadMore"
  >
    <template #cell="{ column, value }">
      <ms-tag v-if="column['key'] == 'status'" size="sm" :theme="value == '正常' ? 'success' : 'warning'">
        {{ value }}
      </ms-tag>
      <text v-else>{{ value }}</text>
    </template>
  </ms-table>
</template>

<script setup lang="ts">
const columns: Record<string, any>[] = [
  { key: 'name', title: '项目', width: 110, fixed: 'left' },
  { key: 'amount', title: '金额', width: 96, align: 'right', sortable: true },
  { key: 'owner', title: '负责人', width: 96 },
  { key: 'status', title: '状态', width: 88, fixed: 'right', align: 'center' },
]

const rows: Record<string, any>[] = [
  { id: '1', name: '研发预算', amount: 12800, owner: '林一', status: '正常' },
  { id: '2', name: '采购审批', amount: 6400, owner: '周二', status: '待核' },
]

function onLoadMore(): void {
  console.log('load more rows')
}
</script>
```

::: details 跨端提示与避坑
- 数据行设置 `checkable: false` 可单行禁用勾选，表头全选会自动跳过禁用行并正确呈现半选态。
- 传入 `max-height > 0` 且行数超过 60 时，表体自动按可视区切片渲染（overscan=6），左右冻结窗格同步纵滚。
- 使用冻结列或 `max-height` 时建议保持单行内容，或通过 `row-height` 显式统一行高，防止左右窗格行高错位。
- 微信小程序横滚容器已按表头与行数自动计算紧贴高度，避免少行表格底部出现多余留白。
- 嵌入外部卡片容器时传入 `plain` 去掉外边框与圆角，防止出现双重边框。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| columns | `Record<string, any>[]` | `[]` | 列配置，支持 `key`、`title`、`width`、`sortable`、`fixed`（`left`/`right`）、`align`、`formatter`、`sortMethod` |
| data | `Record<string, any>[]` | `[]` | 行数据数组；单行设 `checkable: false` 可禁止勾选 |
| rowKey | `string` | `'id'` | 行主键字段名 |
| stripe | `boolean` | `false` | 是否开启斑马纹 |
| bordered | `boolean` | `false` | 是否显示列间竖向分割线 |
| plain | `boolean` | `false` | 去掉外边框与圆角（嵌入外部卡片时使用） |
| showHeader | `boolean` | `true` | 是否显示表头 |
| emptyText | `string` | `'暂无数据'` | 空数据提示文案 |
| loading | `boolean` | `false` | 是否显示加载遮罩 |
| loadingText | `string` | `'加载中…'` | 加载中文案 |
| selectable | `boolean` | `false` | 是否开启左侧勾选列 |
| selectedKeys | `string[]` | `[]` | 选中行主键数组，支持 `v-model:selected-keys` |
| sortKey | `string` | `''` | 当前排序列 `key`，支持 `v-model:sort-key` |
| sortOrder | `'none' \| 'asc' \| 'desc'` | `'none'` | 排序方向，支持 `v-model:sort-order` |
| maxHeight | `number` | `0` | 表体最大高度（px）；`> 0` 开启固定表头与大表窗口化 |
| rowHeight | `number` | `44` | 纵滚或冻结列模式下的固定行高（px，最小 32） |
| showScrollbar | `boolean` | `false` | 是否显示内部 `scroll-view` 滚动条 |
| showSummary | `boolean` | `false` | 是否在表底固定展示汇总行 |
| summaryText | `string` | `'合计'` | 自动汇总行首列文案 |
| summaryRow | `Record<string, any> \| null` | `null` | 自定义汇总行对象（按列 `key` 取值） |
| haptic | `boolean` | `true` | 排序、勾选与单元格点击轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| cell-click | `(rowKey: string, columnKey: string, row: Record<string, any>, rowIndex: number)` | 点击单元格时触发 |
| row-click | `(row: Record<string, any>, rowIndex: number, rowKey: string)` | 点击整行时触发 |
| sort-change | `(key: string, order: string)` | 点击可排序表头触发（按 `asc -> desc -> none` 循环） |
| selection-change | `(keys: string[])` | 勾选变化时触发 |
| scrolltolower | — | `maxHeight > 0` 时表体触底触发（内置 180ms 节流） |
| update:selectedKeys | `(keys: string[])` | 同步 `v-model:selected-keys` |
| update:sortKey | `(key: string)` | 同步 `v-model:sort-key` |
| update:sortOrder | `(order: string)` | 同步 `v-model:sort-order` |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| cell | `{ row, column, value, rowIndex, colIndex }` | 自定义单元格渲染内容 |
| empty | — | 自定义空数据占位内容，默认显示 `emptyText` |
