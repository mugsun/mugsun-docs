---
title: Descriptions 描述列表
demo: pages/demo/display/descriptions
---

# Descriptions 描述列表

成组展示只读详情键值对，支持单双列排布、边框与复制。

## 基础用法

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

## 使用要点

- `items` 单项支持 `copyable` 一键复制、`mono` 等宽数字与 `span: 2` 跨列占满整行。
- 设 `column="2"` 时若屏幕宽度小于 `340px`，会自动降为单列避免文字挤压。
- 复制成功后自动弹出轻提示并切换对勾图标约 `1.6s`，无需业务层手动提示。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `''` | 区块标题 |
| extra | `string` | `''` | 标题栏右侧辅助文字 |
| items | `MsDescriptionItem[]` | `[]` | 键值项列表，单项支持 `label`、`value`、`span`、`copyable`、`mono`、`tone` |
| column | `number` | `1` | 每行列数（`1` 或 `2`，视口宽度 `< 340px` 时自动回落为 `1`） |
| layout | `'horizontal' \| 'vertical'` | `'horizontal'` | 键值排布方向（水平同行或上下分行） |
| bordered | `boolean` | `false` | 是否开启带外框与网格线的边框态 |
| colon | `boolean` | `false` | 水平排布下标签后是否显示冒号（自动区分中文 `：` 与英文 `:`） |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 单元格内边距紧凑度（缺省跟随全局配置） |
| labelWidth | `string` | `''` | 水平排布左侧标签固定宽度（如 `'88px'`）；单列且留空时右侧值自动右对齐 |
| haptic | `boolean` | `true` | 点击复制按钮时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 自定义根节点类名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| copy | `(item: MsDescriptionItem, index: number)` | 写入剪贴板成功后触发，返回对应数据项与索引 |
| item-click | `(item: MsDescriptionItem, index: number)` | 点击键值单元格时触发（点击复制按钮会阻止冒泡） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| title | 自定义标题栏左侧内容，替换 `title` 属性 |
| extra | 自定义标题栏右侧辅助内容，替换 `extra` 属性 |
| label | 自定义单元格标签，作用域参数 `{ item: MsDescriptionItem, index: number }` |
| value | 自定义单元格值区域，作用域参数 `{ item: MsDescriptionItem, index: number }` |
