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

const activeDeviceItems = computed((): MsDescriptionItem[] => {
  return descLocale.value == 'en-US' ? deviceItemsEn : deviceItemsZh
})

const activeOrderItems = computed((): MsDescriptionItem[] => {
  return descLocale.value == 'en-US' ? orderItemsEn : orderItemsZh
})

const activeProfileItems = computed((): MsDescriptionItem[] => {
  return descLocale.value == 'en-US' ? profileItemsEn : profileItemsZh
})

const descLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const gridSize = ref<MsCompactSize>('sm')

function onCopyItem(item: MsDescriptionItem) : void {
  console.log('onCopyItem')
}

function onItemClick(item: MsDescriptionItem) : void {
  console.log('onItemClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | - | 区块标题 |
| extra | `string` | - | 右侧辅助文字 |
| items | `any[]` | - | 键值项列表 |
| column | `number` | - | 每行列数（1 或 2，窄屏自动收敛为 1） |
| layout | `'horizontal' \| 'vertical'` | - | 键值排布：horizontal \| vertical |
| bordered | `boolean` | - | 是否开启网格边框态 |
| colon | `boolean` | - | 水平排布下标签后是否显示冒号 |
| size | `'sm' \| 'md' \| 'lg'` | - | 紧凑度 |
| labelWidth | `string` | - | 水平排布左侧标签固定宽度（如 "88px"） |
| haptic | `boolean` | - | 复制是否触发轻触觉 |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| copy | Emitted on `copy` |
| item-click | Emitted on `item-click` |

## Slots

| Slot | Description |
| --- | --- |
| extra | Named slot `#extra` |
| label | Named slot `#label` |
| title | Named slot `#title` |
| value | Named slot `#value` |
