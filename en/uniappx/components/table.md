---
title: Table
demo: pages/demo/display/table
---

# Table

Structured mobile data table with left/right frozen columns, sticky headers, automatic row windowing above 60 rows, sorting, row selection, and pinned summary rows.

Reach for `ms-table` when users need multi-column comparisons, approval ledgers, or totals; for single-column feeds with thousands of rows, use [Virtual List](./virtual-list).

## Basic usage

The snippet below runs directly in the right-hand phone preview—covering default borders, sorting, per-row disabled selection (`checkable: false`), and wide horizontal scrolling:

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

## Frozen columns, sticky header, summary row, and custom cells

Pin key columns with `fixed: 'left' | 'right'`, set `:max-height="260"` for a sticky header with automatic row windowing, and render tags or actions inside the `#cell` slot:

```vue
<template>
  <ms-table
    :columns="columns"
    :data="rows"
    :max-height="260"
    show-summary
    summary-text="Total"
    @scrolltolower="onLoadMore"
  >
    <template #cell="{ column, value }">
      <ms-tag v-if="column['key'] == 'status'" size="sm" :theme="value == 'Active' ? 'success' : 'warning'">
        {{ value }}
      </ms-tag>
      <text v-else>{{ value }}</text>
    </template>
  </ms-table>
</template>

<script setup lang="ts">
const columns: Record<string, any>[] = [
  { key: 'name', title: 'Project', width: 110, fixed: 'left' },
  { key: 'amount', title: 'Amount', width: 96, align: 'right', sortable: true },
  { key: 'owner', title: 'Owner', width: 96 },
  { key: 'status', title: 'Status', width: 88, fixed: 'right', align: 'center' },
]

const rows: Record<string, any>[] = [
  { id: '1', name: 'R&D Budget', amount: 12800, owner: 'Lin', status: 'Active' },
  { id: '2', name: 'Procurement', amount: 6400, owner: 'Zhou', status: 'Pending' },
]

function onLoadMore(): void {
  console.log('load more rows')
}
</script>
```

::: details Cross-platform tips and gotchas
- Set `checkable: false` on individual rows to disable selection; the header select-all checkbox automatically skips disabled rows and displays indeterminate state accurately.
- When `max-height > 0` and row count exceeds 60, body rows window automatically (overscan 6) while keeping left, center, and right panes vertically synchronized.
- Keep cell contents single-line or set a consistent `row-height` when using frozen columns or `max-height` so row boundaries align across panes.
- On WeChat Mini Program, horizontal scroll height is computed from actual header, row, and summary heights to eliminate the default 240px trailing blank strip.
- Pass `plain` when embedding inside an outer card to suppress double borders.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| columns | `Record<string, any>[]` | `[]` | Column defs supporting `key`, `title`, `width`, `sortable`, `fixed` (`left`/`right`), `align`, `formatter`, `sortMethod` |
| data | `Record<string, any>[]` | `[]` | Row array; set `checkable: false` on a row to disable its checkbox |
| rowKey | `string` | `'id'` | Field name uniquely identifying each row |
| stripe | `boolean` | `false` | Alternating row stripes |
| bordered | `boolean` | `false` | Vertical column dividers |
| plain | `boolean` | `false` | Removes outer border and radius for card embedding |
| showHeader | `boolean` | `true` | Renders table header |
| emptyText | `string` | `'暂无数据'` | Empty placeholder text (auto-localized by locale) |
| loading | `boolean` | `false` | Displays loading overlay |
| loadingText | `string` | `'加载中…'` | Loading overlay label (auto-localized) |
| selectable | `boolean` | `false` | Adds leading row-selection checkbox column |
| selectedKeys | `string[]` | `[]` | Selected row keys (`v-model:selected-keys`) |
| sortKey | `string` | `''` | Active sort column key (`v-model:sort-key`) |
| sortOrder | `'none' \| 'asc' \| 'desc'` | `'none'` | Sort direction (`v-model:sort-order`) |
| maxHeight | `number` | `0` | Max body height (px); `> 0` enables sticky header & auto windowing |
| rowHeight | `number` | `44` | Fixed row height for vertical scroll / frozen columns (min 32) |
| showScrollbar | `boolean` | `false` | Passes `show-scrollbar` to internal `scroll-view` |
| showSummary | `boolean` | `false` | Pins a summary row at the bottom |
| summaryText | `string` | `'合计'` | First-column label for auto-computed summary (auto-localized) |
| summaryRow | `Record<string, any> \| null` | `null` | Custom summary row values keyed by `column.key` |
| haptic | `boolean` | `true` | Light haptic feedback on sort, check, and cell tap |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| cell-click | `(rowKey: string, columnKey: string, row: Record<string, any>, rowIndex: number)` | Fires on cell tap |
| row-click | `(row: Record<string, any>, rowIndex: number, rowKey: string)` | Fires on row tap |
| sort-change | `(key: string, order: string)` | Cycles sortable header through `asc -> desc -> none` |
| selection-change | `(keys: string[])` | Fires when selected keys change |
| scrolltolower | — | Fires at bottom when `maxHeight > 0` (180ms throttle) |
| update:selectedKeys | `(keys: string[])` | Syncs `v-model:selected-keys` |
| update:sortKey | `(key: string)` | Syncs `v-model:sort-key` |
| update:sortOrder | `(order: string)` | Syncs `v-model:sort-order` |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| cell | `{ row, column, value, rowIndex, colIndex }` | Custom cell content |
| empty | — | Custom empty state replacing `emptyText` |
