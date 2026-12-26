---
title: Thinking
demo: pages/demo/media/thinking
---

# Thinking

Collapsible reasoning panel displaying AI thought process, elapsed time, and active pulse.

## Basic usage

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

## Usage notes

- When both `content` and the default slot are empty, the header is non-interactive and renders as a compact status strip.
- While streaming with `status="thinking"` and `maxHeight > 0`, appending to `content` automatically scrolls the internal `<scroll-view>` to the bottom.
- The copy button appears only when `copyable` is enabled, the panel is expanded, and `content` is non-empty; its copied label resets automatically after 1.5 seconds.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| status | `'thinking' \| 'done' \| 'error'` | `'done'` | Reasoning phase: `thinking`, `done`, or `error` (interrupted) |
| title | `string` | `''` | Custom header text; auto-generates localized status text with duration when empty |
| duration | `number` | `0` | Reasoning duration in seconds (`> 0` displays verbatim; `<= 0` with `liveTimer` counts live during `thinking`) |
| content | `string` | `''` | Reasoning body text (overridden when a default slot is provided) |
| expanded | `boolean \| null` | `null` | Controlled expanded state via `v-model:expanded`; defaults to open during `thinking` and collapsed otherwise |
| modelValue | `boolean \| null` | `null` | Controlled expanded state via default `v-model` (takes precedence over `expanded` when non-null) |
| autoExpand | `boolean` | `true` | Automatically expands in uncontrolled mode when entering `thinking` |
| autoCollapse | `boolean` | `false` | Automatically collapses in uncontrolled mode when transitioning from `thinking` to `done` unless toggled manually |
| liveTimer | `boolean` | `true` | Runs an internal per-second stopwatch while `status="thinking"` and `duration <= 0` |
| maxHeight | `number` | `220` | Max body height in px (`> 0` enables `<scroll-view>` with streaming auto-scroll; `0` disables height cap) |
| copyable | `boolean` | `false` | Displays a one-tap copy button in the header when expanded with non-empty `content` |
| haptic | `boolean` | `true` | Triggers light haptic feedback when toggling or copying |
| customClass | `string` | `''` | Extra CSS class appended to the root container |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| toggle | `expanded: boolean` | Fires when the panel expands or collapses |
| copy | `content: string` | Fires after `content` is copied to the clipboard successfully |
| copy-fail | `err: any` | Fires when writing to the clipboard fails |
| update:expanded | `expanded: boolean` | Fires when expanded state changes to sync `v-model:expanded` |
| update:modelValue | `expanded: boolean` | Fires when expanded state changes to sync default `v-model` |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom reasoning body content replacing the default `content` text block |

## Methods

| Method | Description |
| --- | --- |
| `toggle(): void` | Toggles expanded state (no-op when neither `content` nor valid slot content is present) |
| `setExpanded(open: boolean): void` | Sets expanded state directly and emits `toggle` plus `v-model` updates on change |
