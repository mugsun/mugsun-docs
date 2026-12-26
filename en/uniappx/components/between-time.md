---
title: Between Time
demo: pages/demo/form/between-time
---

# Between Time

Start-and-end date or time range picker panel with presets and range validation.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-between-time
    v-model="baseRange"
    @confirm="onBaseConfirm"
    @cancel="onBaseCancel"
    @clear="onBaseClear"
  />
  <ms-between-time
    v-model="shortcutRange"
    start="2025-01-01"
    end="2026-12-31"
    :shortcuts="customShortcuts"
    title="选择统计周期"
    @change="onShortcutChange"
    @confirm="onShortcutConfirm"
  />
  <ms-between-time
    v-model="precisionRange"
    :mode="precisionMode"
    start="2025-01-01 00:00:00"
    end="2026-12-31 23:59:59"
    title="多级精度区间"
    @confirm="onPrecisionConfirm"
  />
</template>

<script setup lang="ts">
const baseRange = ref<string[]>(['2026-03-01', '2026-03-15'])

const customShortcuts: MsBetweenTimeShortcut[] = [
  'today',
  'week',
  'month',
  'year',
  { label: '近 7 天', days: 7 },
  { label: '近 30 天', days: 30 },
  { label: '春季活动档', range: ['2026-03-01', '2026-03-20'] },
]

const precisionMode = ref<MsBetweenTimeMode>('date')

const precisionRange = ref<string[]>(['2026-03-01', '2026-03-15'])

const shortcutRange = ref<string[]>(['2026-03-01', '2026-03-15'])

function onBaseConfirm(range: string[], detail: Record<string, any>) : void {
  console.log('onBaseConfirm')
}

function onBaseCancel() : void {
  console.log('onBaseCancel')
}

function onBaseClear() : void {
  console.log('onBaseClear')
}

function onShortcutChange(range: string[]) : void {
  console.log('onShortcutChange')
}

function onShortcutConfirm(range: string[]) : void {
  console.log('onShortcutConfirm')
}

function onPrecisionConfirm(range: string[]) : void {
  console.log('onPrecisionConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string[]` | - | 受控起止时间二元组 [startStr, endStr]，空数组表示未选 |
| visible | `boolean` | - | 弹窗显隐受控（仅 usePopup=true 生效） |
| mode | `'year' \| 'month' \| 'date' \| 'hour' \| 'minute' \| 'second'` | - | 选择精度：year / month / date / hour / minute / second |
| start | `string` | - | 可选下界日期时间串 |
| end | `string` | - | 可选上界日期时间串 |
| format | `string` | - | 自定义展示与回传格式模板 |
| shortcuts | `(any \| any)[]` | - | 快捷范围列表（内置 preset 或自定义对象） |
| showShortcuts | `boolean` | - | 是否显示顶部快捷范围胶囊栏 |
| showHeader | `boolean` | - | 是否显示面板顶栏（内联模式下可设为 false 隐藏） |
| clearable | `boolean` | - | 是否显示清空操作 |
| disabled | `boolean` | - | 是否禁用 |
| title | `string` | - | 弹窗标题 |
| cancelText | `string` | - | 取消按钮文案 |
| confirmText | `string` | - | 确定按钮文案 |
| startLabel | `string` | - | 开始时间标签文案 |
| endLabel | `string` | - | 结束时间标签文案 |
| rangeSeparator | `string` | - | 起止分隔文案 |
| clearText | `string` | - | 清空按钮文案 |
| invertedNoticeText | `string` | - | 起止倒挂提示文案 |
| correctedNoticeText | `string` | - | 已自动调整提示文案 |
| usePopup | `boolean` | - | true 经 ms-popup 底部弹出，false 直接内联渲染面板 |
| columnUnits | `string[]` | - | 可选列单位后缀 |
| fieldLabel | `string` | - | 一行表单标题（传非空且未写默认槽时以表单行形态渲染） |
| placeholder | `string` | - | 未选占位文案 |
| zIndex | `number` | - | 弹层层级（默认 960，低于顶层 dialogPage） |
| haptic | `boolean` | - | 滚轮、切换、快捷项与确认时是否触发轻触觉反馈 |
| customClass | `string` | - | 自定义根节点类名 |

## Events

| Event | Description |
| --- | --- |
| cancel | Emitted on `cancel` |
| change | Emitted on `change` |
| clear | Emitted on `clear` |
| confirm | Emitted on `confirm` |
| update:modelValue | Emitted on `update:modelValue` |
| update:visible | Emitted on `update:visible` |

## Slots

| Slot | Description |
| --- | --- |
| default | Default content |

## Methods

| Method | Description |
| --- | --- |
| clear() | Exposed instance method `clear` |
| close() | Exposed instance method `close` |
| getRange() | Exposed instance method `getRange` |
| open() | Exposed instance method `open` |
