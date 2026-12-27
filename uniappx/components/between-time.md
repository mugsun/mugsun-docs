---
title: Between Time 时段选择
demo: pages/demo/form/between-time
---

# Between Time 时段选择

起止时间或日期区间选择面板，支持快捷预设与顺序校验。

## 基础用法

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

## 使用要点

- 开始晚于结束时，确认会自动交换顺序并通过 `detail.corrected` 通知业务层。
- 每次打开面板自动刷新时钟基线，跨午夜后「今日 / 本周」预设仍保持准确。
- 设 `use-popup="false"` 可直接内联渲染面板，传 `field-label` 则呈表单行。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string[]` | `[]` | 受控起止时间二元组 `[startStr, endStr]`，空数组表示未选（支持 `v-model`） |
| visible | `boolean` | `false` | 弹窗显隐受控（仅 `usePopup` 为 `true` 时生效，支持 `v-model:visible`） |
| mode | `'year' \| 'month' \| 'date' \| 'hour' \| 'minute' \| 'second'` | `'date'` | 选择精度：`year` / `month` / `date` / `hour` / `minute` / `second` |
| start | `string` | `''` | 可选下界日期时间串 |
| end | `string` | `''` | 可选上界日期时间串 |
| format | `string` | `''` | 自定义展示与回传格式模板（留空按 `mode` 自动匹配标准格式） |
| shortcuts | `MsBetweenTimeShortcut[]` | `['today', 'week', 'month', 'year']` | 快捷范围列表，支持内置预设（`'today' \| 'week' \| 'month' \| 'quarter' \| 'year'`）或 `{ label, days?, range? }` |
| showShortcuts | `boolean` | `true` | 是否显示顶部快捷范围胶囊栏 |
| showHeader | `boolean` | `true` | 是否显示面板顶栏（内联模式下可设为 `false` 隐藏） |
| clearable | `boolean` | `true` | 是否显示清空操作 |
| disabled | `boolean` | `false` | 是否禁用（会继承外层 `<ms-form>` 禁用或只读态） |
| title | `string` | `'选择时间区间'` | 弹窗标题（默认文案自动本地化） |
| cancelText | `string` | `'取消'` | 取消按钮文案（默认文案自动本地化） |
| confirmText | `string` | `'确定'` | 确定按钮文案（默认文案自动本地化） |
| startLabel | `string` | `'开始时间'` | 开始时间标签文案（默认文案自动本地化） |
| endLabel | `string` | `'结束时间'` | 结束时间标签文案（默认文案自动本地化） |
| rangeSeparator | `string` | `'至'` | 起止分隔文案（默认文案自动本地化） |
| clearText | `string` | `'清空'` | 清空按钮文案（默认文案自动本地化） |
| invertedNoticeText | `string` | `'开始晚于结束，确认时将自动调整起止顺序'` | 起止倒挂提示文案（默认文案自动本地化） |
| correctedNoticeText | `string` | `'已自动调整起止顺序'` | 已自动调整顺序后的提示文案（默认文案自动本地化） |
| usePopup | `boolean` | `true` | `true` 时经 `<ms-popup>` 底部弹出，`false` 时直接内联渲染面板 |
| columnUnits | `string[]` | `[]` | 自定义列单位后缀（留空时按语言使用年/月/日/时/分/秒） |
| fieldLabel | `string` | `''` | 表单行标题（非空且未写默认插槽时以单行表单项形态渲染） |
| placeholder | `string` | `'请选择时间区间'` | 未选占位文案（默认文案自动本地化） |
| zIndex | `number` | `0` | 弹层层级（`0` 时沿用 `<ms-popup>` 默认层级） |
| haptic | `boolean` | `true` | 滚轮切换、快捷项、清空与确认时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 自定义根节点类名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(range: string[])` | 确认选择或清空区间时触发，配合 `v-model` 使用（清空时为 `[]`） |
| update:visible | `(visible: boolean)` | 弹窗显隐状态变化时触发，配合 `v-model:visible` 使用 |
| change | `(range: string[])` | 滚轮滚动、键盘步进或点选快捷项导致草稿区间变化时实时触发，返回归一化后的 `[startText, endText]` |
| confirm | `(range: string[], detail: { start: string; end: string; corrected: boolean })` | 点击确定时触发，返回起止二元组及详情（`corrected` 标明是否自动交换了倒挂起止） |
| cancel | — | 点击取消或点遮罩关闭放弃本次草稿修改时触发 |
| clear | — | 点击清空按钮或调用 `clear()` 清空区间时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ visible, start, end, text, disabled }` | 自定义 `usePopup` 模式下的触发器区域（传入后替换默认卡片或表单行触发器） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 打开底部选择弹窗并刷新时钟基线（仅 `usePopup` 为 `true` 且未禁用时生效） |
| `close()` | 关闭底部选择弹窗（仅 `usePopup` 为 `true` 时生效） |
| `clear()` | 清空已选区间并派发 `update:modelValue([])` 与 `clear` 事件 |
| `getRange(): string[]` | 返回当前已确认起止时间数组的浅拷贝（未选时返回 `[]`） |
