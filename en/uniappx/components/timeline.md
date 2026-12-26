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
  <!-- {{ tlLocale == 'en-US' ? 'Empty & Pending' : '空态与多语言' }} -->
  <ms-timeline />
  <ms-timeline :items="pendingSampleItems" pending />
</template>

<script setup lang="ts">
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

function onNodeTap(item: MsTimelineItem) : void {
  console.log('onNodeTap')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `any[]` | - | 节点列表 |
| mode | `'left' \| 'right'` | - | 轴线位置：left（默认轴在左，内容在右）\| right（轴在右，内容在左） |
| reverse | `boolean` | - | 是否倒序排列 |
| pending | `boolean` | - | 是否在末尾展示进行中节点 |
| pendingText | `string` | - | 进行中文案 |
| size | `'sm' \| 'md' \| 'lg'` | - | 节点与间距紧凑度 |
| emptyText | `string` | - | 空数据占位文案 |
| clickable | `boolean` | - | 点击节点是否可交互并触发轻触觉 |
| haptic | `boolean` | - | 是否开启触觉反馈 |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| item-click | Emitted on `item-click` |

## Slots

| Slot | Description |
| --- | --- |
| dot | Named slot `#dot` |
| empty | Named slot `#empty` |
| item | Named slot `#item` |
| pending | Named slot `#pending` |
