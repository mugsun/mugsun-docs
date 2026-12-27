---
title: Timeline
demo: pages/demo/display/timeline
---

# Timeline

Vertical timeline for logistics tracking and approval history with status dot tones.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 物流追踪 -->
  <ms-timeline :items="logisticsItems" :reverse="isReverse" clickable @item-click="onNodeTap" />
  <!-- 审批流与图标节点 -->
  <ms-timeline :items="approvalItems" pending pending-text="财务复核处理中…" />
  <!-- 右侧轴线与紧凑间距 -->
  <ms-timeline :items="compactItems" mode="right" size="sm" />
  <!-- 空态与进行中 -->
  <ms-timeline />
  <ms-timeline :items="pendingSampleItems" pending />
</template>

<script setup lang="ts">
import type { MsTimelineItem } from '@/uni_modules/ms-ui/types'

const tlLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const approvalItems: MsTimelineItem[] = [
  {
    title: '发起采购申请',
    desc: '林浅夏 · 提交年度设计协作软件续费申请',
    time: '03-18 09:30',
    tone: 'success',
    icon: 'checkmark',
  },
  {
    title: '部门负责人已通过',
    desc: '周明远 · 同意采购方案，按预算执行',
    time: '03-18 11:12',
    tone: 'primary',
    icon: 'checkmark',
    lineStyle: 'dashed',
  },
]

const compactItems: MsTimelineItem[] = [
  { title: '发布 v2.4 正式版', time: '10:00', tone: 'primary', active: true },
  { title: '完成四端真机回归', time: '09:15', tone: 'success' },
  { title: '合并性能压测补丁', time: '昨天 21:30' },
]

const isReverse = ref(false)

const logisticsItems: MsTimelineItem[] = [
  {
    title: '已签收 · 智能快递柜',
    desc: '您的快件已存入高新园区 3 号柜，取件码已发送至手机短信。',
    time: '今天 14:26',
    tone: 'success',
    icon: 'checkmark',
    active: true,
  },
  {
    title: '派送中 · 张师傅',
    desc: '快件正在派送途中，预计 30 分钟内送达。',
    time: '今天 11:05',
    tone: 'primary',
  },
  {
    title: '到达上海虹桥转运中心',
    desc: '已完成干线分拣并装车发往目的地网点。',
    time: '昨天 22:18',
  },
  {
    title: '商家已揽收',
    desc: '示例速运已从杭州仓完成揽件扫描。',
    time: '昨天 16:40',
    lineStyle: 'dashed',
  },
]

const pendingSampleItems = computed((): MsTimelineItem[] => {
  if (tlLocale.value == 'en-US') {
    return [{ title: 'Order confirmed', time: '09:40', tone: 'success', icon: 'checkmark' }]
  }
  return [{ title: '订单已确认', time: '09:40', tone: 'success', icon: 'checkmark' }]
})

function onNodeTap(item: MsTimelineItem, index: number): void {
  console.log('onNodeTap', item.title, index)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Even with `reverse` enabled, `item-click` and scoped slots pass the original `index` from the `items` array.
- Set `lineStyle: 'dashed'` on an item to render a dashed connector segment for upcoming or in-progress steps.
- Marking an item `active: true` without an explicit `tone` highlights both its dot and title in the primary theme color.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `MsTimelineItem[]` | `[]` | Timeline nodes accepting `{ title, desc?, time?, tone?, icon?, active?, lineStyle? }` |
| mode | `'left' \| 'right'` | `'left'` | Rail side: `left` (rail on left, content on right) or `right` (rail on right, content on left) |
| reverse | `boolean` | `false` | Renders items in reverse order |
| pending | `boolean` | `false` | Appends a trailing in-progress node with a spinner |
| pendingText | `string` | `'进行中…'` | Default label for the pending node (auto-localized by locale) |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Vertical spacing density (inherits from `<ms-config-provider>` when omitted) |
| emptyText | `string` | `'暂无数据'` | Empty placeholder text when `items` is empty and `pending` is `false` (auto-localized by locale) |
| clickable | `boolean` | `false` | Enables row tap/keyboard interaction and emits `item-click` |
| haptic | `boolean` | `true` | Triggers light haptic feedback on tap when `clickable` is enabled |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| item-click | `item: MsTimelineItem, index: number` | Fires when a row is tapped or activated via keyboard while `clickable` is true, passing the original item and array index |

## Slots

| Slot | Description |
| --- | --- |
| dot | Custom node indicator replacing the default dot/icon, receiving `{ item: MsTimelineItem; index: number }` |
| item | Custom node body content, receiving `{ item: MsTimelineItem; index: number }` |
| pending | Custom trailing pending node content replacing `pendingText` |
| empty | Custom empty placeholder replacing `emptyText` |
