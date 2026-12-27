---
title: Descriptions
demo: pages/demo/display/descriptions
---

# Descriptions

Key-value detail list supporting single/multi-column layouts, borders, and copy.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 订单明细（可复制单号） -->
  <ms-descriptions
    :title="descLocale == 'en-US' ? 'Order Details' : '账单详情'"
    :extra="descLocale == 'en-US' ? 'Completed' : '已完成'"
    :items="activeOrderItems"
    @copy="onCopyItem"
    @item-click="onItemClick"
  />
  <!-- 双列网格与带边框 -->
  <ms-descriptions
    :items="activeDeviceItems"
    :column="2"
    layout="vertical"
    :bordered="false"
    :size="gridSize"
    @copy="onCopyItem"
  />
  <!-- 固定标签宽度与冒号 -->
  <ms-descriptions :items="activeProfileItems" label-width="72px" colon @copy="onCopyItem" />
  <!-- 空态默认 -->
  <ms-descriptions />
</template>

<script setup lang="ts">
import type { MsCompactSize, MsDescriptionItem } from '@/uni_modules/ms-ui'

const deviceItemsEn: MsDescriptionItem[] = [
  { label: 'Model', value: 'Pro Studio 14' },
  { label: 'Warranty', value: 'Active', tone: 'success' },
  { label: 'Serial', value: 'C02X94K2MD', copyable: true, mono: true },
  { label: 'Expires', value: '2028-06-30', mono: true },
  { label: 'Shipping', value: '12F Tower A, Cloud Park, Xuhui District, Shanghai', span: 2 },
]

const deviceItemsZh: MsDescriptionItem[] = [
  { label: '产品型号', value: 'Pro Studio 14' },
  { label: '服务状态', value: '保修中', tone: 'success' },
  { label: '序列号', value: 'C02X94K2MD', copyable: true, mono: true },
  { label: '到期日期', value: '2028-06-30', mono: true },
  { label: '配送地址', value: '上海市徐汇区漕河泾开发区云起中心 A 座 12F', span: 2 },
]

const orderItemsEn: MsDescriptionItem[] = [
  { label: 'Order ID', value: 'MS202612208941', copyable: true, mono: true },
  { label: 'Amount', value: '$ 299.00', tone: 'primary', mono: true },
  { label: 'Method', value: 'WeChat Pay' },
  { label: 'Status', value: 'Settled', tone: 'success' },
  { label: 'Created', value: '2026-12-20 14:28', mono: true },
]

const orderItemsZh: MsDescriptionItem[] = [
  { label: '订单编号', value: 'MS202612208941', copyable: true, mono: true },
  { label: '支付金额', value: '¥ 299.00', tone: 'primary', mono: true },
  { label: '支付方式', value: '微信支付' },
  { label: '结算状态', value: '已入账', tone: 'success' },
  { label: '下单时间', value: '2026-12-20 14:28', mono: true },
]

const profileItemsEn: MsDescriptionItem[] = [
  { label: 'Contact', value: 'Lin Qianxia' },
  { label: 'Phone', value: '138 0013 8000', copyable: true, mono: true },
  { label: 'Team', value: 'Mobile Experience' },
]

const profileItemsZh: MsDescriptionItem[] = [
  { label: '联系人', value: '林浅夏' },
  { label: '联系电话', value: '138 0013 8000', copyable: true, mono: true },
  { label: '所属团队', value: '移动端基础体验组' },
]

const descLocale = ref<'zh-CN' | 'en-US'>('zh-CN')
const gridSize = ref<MsCompactSize>('sm')

const activeDeviceItems = computed((): MsDescriptionItem[] => {
  return descLocale.value == 'en-US' ? deviceItemsEn : deviceItemsZh
})

const activeOrderItems = computed((): MsDescriptionItem[] => {
  return descLocale.value == 'en-US' ? orderItemsEn : orderItemsZh
})

const activeProfileItems = computed((): MsDescriptionItem[] => {
  return descLocale.value == 'en-US' ? profileItemsEn : profileItemsZh
})

function onCopyItem(item: MsDescriptionItem, index: number): void {
  console.log('onCopyItem', item, index)
}

function onItemClick(item: MsDescriptionItem, index: number): void {
  console.log('onItemClick', item, index)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Each entry in `items` supports `copyable` one-tap copy, `mono` tabular digits, semantic `tone`, and `span: 2` to fill a full row.
- Setting `column="2"` automatically collapses to a single column on narrow viewports below `340px` to prevent cramped text.
- Copying shows a success toast and flips the icon to a checkmark for `1.6s` automatically.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Section header title |
| extra | `string` | `''` | Auxiliary text rendered on the right side of the header |
| items | `MsDescriptionItem[]` | `[]` | Key-value entries (`label`, `value`, `span`, `copyable`, `mono`, `tone`) |
| column | `number` | `1` | Columns per row (`1` or `2`; auto-collapses to `1` when viewport width `< 340px`) |
| layout | `'horizontal' \| 'vertical'` | `'horizontal'` | Arrangement of label and value within each cell |
| bordered | `boolean` | `false` | Renders an outer border and grid dividers between cells |
| colon | `boolean` | `false` | Appends a locale-aware colon after labels in horizontal layout |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Cell padding density (falls back to global config size when omitted) |
| labelWidth | `string` | `''` | Fixed label width in horizontal layout (e.g. `'88px'`); values right-align in single-column mode when empty |
| haptic | `boolean` | `true` | Triggers light haptic feedback when copying a value |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| copy | `(item: MsDescriptionItem, index: number)` | Emitted after writing the cell value to the clipboard |
| item-click | `(item: MsDescriptionItem, index: number)` | Emitted when a cell is tapped (tapping the copy button stops propagation) |

## Slots

| Slot | Description |
| --- | --- |
| title | Custom header title content replacing the `title` prop |
| extra | Custom trailing header content replacing the `extra` prop |
| label | Custom cell label with scoped props `{ item: MsDescriptionItem, index: number }` |
| value | Custom cell value content with scoped props `{ item: MsDescriptionItem, index: number }` |
