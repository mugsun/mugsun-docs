---
title: Thinking 深度思考
demo: pages/demo/media/thinking
---

# Thinking 深度思考

折叠展示 AI 推理过程、耗时计时与思考中动效的状态面板。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-thinking />
  <!-- 实时思考与状态切换 -->
  <ms-thinking
    v-model:expanded="expanded"
    :status="status"
    :duration="3.8"
    :content="activeReasoning"
    copyable
    @toggle="onToggle"
    @copy="onCopy"
  />
  <!-- 长推理链与自定义标题 -->
  <ms-thinking
    status="done"
    title="出行方案拆解（4 步）"
    :max-height="180"
    :expanded="true"
    copyable
    :content="longReasoning"
    @copy="onCopy"
  />
</template>

<script setup lang="ts">
type Status = 'thinking' | 'done' | 'error'

const demoLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const reasoning = '1. 先结合出行日期、往返车次与酒店位置筛选核心街区。\n2. 对比直达高铁与晚班航班的总耗时及交通接驳成本。\n3. 汇总预算区间并生成可直接预订的三日行程建议。'

const reasoningEn = '1. Narrow central neighborhoods based on arrival time and transit.\n2. Compare high-speed rail and evening flights by door-to-door time.\n3. Combine hotel rates into a ready-to-book three-day itinerary.'

const activeReasoning = computed((): string => {
  return demoLocale.value == 'en-US' ? reasoningEn : reasoning
})

const expanded = ref(true)

const longReasoning = '1. 第一天上午抵达后寄存行李，沿西湖孤山线步行游览避开午后高峰。\n2. 第二天安排灵隐飞来峰与龙井茶园半日漫步，傍晚顺路体验河坊街夜市。\n3. 依据天气预报在室内场馆与户外步道间预留备选时段，降低降雨影响。\n4. 汇总门票预约窗口与返程高铁检票时间，确保整段行程节奏从容不赶场。'

const status = ref<Status>('thinking')

function onToggle(open: boolean): void {
  console.log('onToggle', open)
}

function onCopy(text: string): void {
  console.log('onCopy', text.length)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 无 `content` 且无有效默认插槽时头部不可折叠，组件仅作为纯状态栏渲染。
- `status="thinking"` 流式追加 `content` 且 `maxHeight > 0` 时，内部滚动区会自动滚底。
- 复制按钮仅在 `copyable`、已展开且传入 `content` 时显示，复制成功后 1.5 秒自动复位。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| status | `'thinking' \| 'done' \| 'error'` | `'done'` | 思考状态：`thinking`（思考中）、`done`（已完成）、`error`（已中断） |
| title | `string` | `''` | 自定义标题；空串时按 `status` 与耗时自动生成本地化文案 |
| duration | `number` | `0` | 思考耗时（秒）；`> 0` 时展示，`<= 0` 且思考中开启 `liveTimer` 时自动秒表计时 |
| content | `string` | `''` | 推理过程正文（也可使用默认插槽覆盖） |
| expanded | `boolean \| null` | `null` | 受控展开态，支持 `v-model:expanded`；未传时思考中默认展开、其余态折叠 |
| modelValue | `boolean \| null` | `null` | 受控展开态，兼容默认 `v-model`（非 `null` 时优先于 `expanded`） |
| autoExpand | `boolean` | `true` | 非受控模式下进入 `thinking` 状态时是否自动展开 |
| autoCollapse | `boolean` | `false` | 非受控模式下从 `thinking` 切为 `done` 且未手动切换时是否自动折叠 |
| liveTimer | `boolean` | `true` | 思考中且未传入 `duration` 时是否启用内置每秒实时计时 |
| maxHeight | `number` | `220` | 正文区最大高度（px）；`> 0` 启用内部 `<scroll-view>` 并随流式内容滚底，`0` 不限高 |
| copyable | `boolean` | `false` | 展开且存在 `content` 时是否在头部显示一键复制按钮 |
| haptic | `boolean` | `true` | 展开/折叠或点击复制时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 根节点外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| toggle | `expanded: boolean` | 展开/折叠状态改变时触发，参数为最新展开态 |
| copy | `content: string` | 点击复制并写入剪贴板成功后触发，参数为已复制的推理正文 |
| copy-fail | `err: any` | 剪贴板写入失败时触发，参数为系统错误对象 |
| update:expanded | `expanded: boolean` | 展开状态变更时触发，用于 `v-model:expanded` 同步 |
| update:modelValue | `expanded: boolean` | 展开状态变更时触发，用于默认 `v-model` 同步 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义推理正文内容，传入后覆盖默认 `content` 文本渲染 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `toggle(): void` | 切换展开/折叠状态（无正文且无有效插槽内容时忽略） |
| `setExpanded(open: boolean): void` | 直接设置展开状态，状态变化时同步派发 `toggle` 与 `v-model` 更新事件 |
