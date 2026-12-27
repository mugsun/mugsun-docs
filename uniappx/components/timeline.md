---
title: Timeline 时间轴
demo: pages/demo/display/timeline
---

# Timeline 时间轴

纵向展示物流轨迹与审批流转节点，支持状态点色与时间戳。

## 基础用法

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

## 使用要点

- 开启 `reverse` 倒序展示时，`item-click` 与插槽中的 `index` 仍为原 `items` 数组下标。
- 节点配置 `lineStyle: 'dashed'` 可渲染虚线连接轴，适合待推进或预计到达节点。
- 仅设置 `active: true` 且未指定 `tone` 时，节点圆点与标题会自动采用主题主色高亮。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| items | `MsTimelineItem[]` | `[]` | 节点列表，每项支持 `{ title, desc?, time?, tone?, icon?, active?, lineStyle? }` |
| mode | `'left' \| 'right'` | `'left'` | 轴线位置：`left`（轴在左，内容在右）或 `right`（轴在右，内容在左） |
| reverse | `boolean` | `false` | 是否倒序排列节点 |
| pending | `boolean` | `false` | 是否在末尾展示带加载图标的进行中节点 |
| pendingText | `string` | `'进行中…'` | 末尾进行中节点文案（随语言自动本地化） |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 节点纵向间距紧凑度（未传时继承 `<ms-config-provider>`） |
| emptyText | `string` | `'暂无数据'` | `items` 为空且 `pending` 为 `false` 时的占位文案（随语言自动本地化） |
| clickable | `boolean` | `false` | 节点行是否可点击交互并派发 `item-click` 事件 |
| haptic | `boolean` | `true` | 开启 `clickable` 后点击节点是否触发轻触觉反馈 |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| item-click | `item: MsTimelineItem, index: number` | 开启 `clickable` 后点击或键盘激活节点时触发，返回原始节点与原数组下标 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| dot | 自定义节点圆点或图标区域，作用域参数 `{ item: MsTimelineItem; index: number }` |
| item | 自定义节点正文内容区域，作用域参数 `{ item: MsTimelineItem; index: number }` |
| pending | 自定义末尾进行中节点内容，覆盖 `pendingText` |
| empty | 自定义空数据占位内容，覆盖 `emptyText` |
