---
title: Calendar 日历
demo: pages/demo/form/calendar
---

# Calendar 日历

月历日期选择器，支持单选、多选与区间模式，内置连续滚月吸顶、快捷区间与价格角标。

适合酒店入离、报表周期与多日排班；需要选到时分秒或滚轮快速选年份时改用 [Picker Date 日期](./picker-date)。

## 基础用法

右侧手机演示内联区间与角标标记、单选翻月以及底部弹层三种模式：

<!-- demo-snippets:start -->
```vue
<template>
  <ms-calendar
    v-model:value="inlineText"
    type="range"
    switch-mode="month"
    :use-popup="false"
    :show-confirm="false"
    min-date="2026-03-01"
    max-date="2026-03-31"
    :marks="inlineMarks"
    @change="onInlineChange"
  />
  <ms-calendar
    ref="resetCalRef"
    value="2026-04-10"
    type="single"
    switch-mode="month"
    :use-popup="false"
    :show-confirm="false"
    :auto-close="false"
    min-date="2026-04-01"
    max-date="2026-04-30"
    @change="onResetCalChange"
  />
  <ms-calendar
    v-model:visible="defaultCalVisible"
    v-model:value="defaultCalText"
    @confirm="onSingleConfirm"
  />
</template>

<script setup lang="ts">
const defaultCalText = ref('')

const defaultCalVisible = ref(false)

const inlineMarks = [
  { date: '2026-03-12', prefix: '', suffix: '¥60' } as Record<string, any>,
  { date: '2026-03-15', prefix: '休', suffix: '' } as Record<string, any>,
]

const inlineText = ref('2026-03-10,2026-03-18')

function onInlineChange(v: string) : void {
  console.log('onInlineChange')
}

function onResetCalChange(v: string) : void {
  console.log('onResetCalChange')
}

function onSingleConfirm(v: string) : void {
  console.log('onSingleConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## 快捷区间、跨度上限与数组绑定

`v-model` 兼容逗号串与 `string[]`，搭配 `shortcuts`、`max-days` 与禁用日搭建预订日历：

```vue
<template>
  <ms-button @click="open = true">选择入住区间</ms-button>
  <ms-calendar
    v-model:visible="open"
    v-model="rangeVal"
    type="range"
    title="选择入住与离店"
    :max-days="14"
    show-clear
    :shortcuts="shortcuts"
    :disabled-dates="['2026-05-03']"
    :day-formatter="formatDay"
    @overlimit="onOverlimit"
    @disabled-range="onDisabledRange"
  />
</template>

<script setup lang="ts">
const open = ref(false)
const rangeVal = ref<string[]>(['2026-05-01', '2026-05-02'])

const shortcuts = [
  { label: '五一短假', value: ['2026-05-01', '2026-05-02'] },
  { label: '连住三晚', value: ['2026-05-05', '2026-05-08'] },
]

function formatDay(dateKey: string): { prefix?: string; suffix?: string } | null {
  if (dateKey == '2026-05-01') return { prefix: '节', suffix: '¥399' }
  return null
}

function onOverlimit(days: number): void {
  uni.showToast({ title: '最多连选 ' + days + ' 天', icon: 'none' })
}

function onDisabledRange(): void {
  uni.showToast({ title: '所选区间包含不可订日期', icon: 'none' })
}
</script>
```

::: details 跨端提示与避坑
- App 端连续滚月用原生 `<list-view>` 与 `<sticky-header>` 吸顶，其他端用 `<scroll-view>`。
- 区间选择会自动检查 `disabled-dates`，若起止之间跨过禁用日会拦截并派发 `disabled-range`。
- 未传边界时，按月切换模式默认开放百年历史至未来二十年；连续滚月默认渲染前后 6 个月（上限 `maxMonths`）。
- 绑定 `string[]` 时 `change` 与 `confirm` 也回传数组，绑定逗号字符串则回传字符串，两者可无缝互换。
- 每周 7 列采用等分 Flex 排布避免 `14.28%` 舍入细缝；置于 `ms-form` 内自动继承表单只读与禁用。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `'single' \| 'multiple' \| 'range'` | `'single'` | 选择模式：单选、多选或日期区间 |
| modelValue / value | `string \| string[]` | `''` | 选中值，支持逗号分隔串或 `string[]`（输出保持同类型） |
| minDate | `string` | `''` | 可选最小日期（`YYYY-MM-DD`） |
| maxDate | `string` | `''` | 可选最大日期（`YYYY-MM-DD`） |
| maxMonths | `number` | `36` | 连续滚月模式渲染月数上限（最高 `120`） |
| firstDayOfWeek | `number` | `0` | 一周起始：`0` 周日至 `6` 周六 |
| disabledDates | `string[]` | `[]` | 禁用日期列表（`YYYY-MM-DD`） |
| marks | `Record<string, any>[]` | `[]` | 日期角标 `{ date, prefix?, suffix?, text? }` |
| dayFormatter | `((dateKey: string, day: number) => { prefix?: string, suffix?: string } \| null) \| null` | `null` | 动态格式化单日上下标记文案 |
| switchMode | `'none' \| 'month'` | `'none'` | 切月方式：`none` 连续滚月；`month` 按月翻页 |
| title | `string` | `''` | 标题（留空按月模式用当前年月，连续弹窗用默认提示） |
| weekdays | `string[]` | `[]` | 自定义 7 天星期文案（留空按语言自动本地化） |
| shortcuts | `{ label: string, value: string \| string[] }[]` | `[]` | 头部横向快捷日期或区间选项 |
| readonly | `boolean` | `false` | 是否只读 |
| allowSameDay | `boolean` | `false` | `range` 模式下是否允许起止为同一天 |
| showConfirm | `boolean` | `true` | 是否显示底部确认按钮 |
| confirmText | `string` | `'确定'` | 确认按钮文案（随语言自动切换） |
| visible | `boolean` | `false` | 弹层显隐（`usePopup` 为 `true` 时生效），支持 `v-model:visible` |
| usePopup | `boolean` | `true` | 是否包在底部弹层内；`false` 改为内联日历 |
| autoClose | `boolean` | `true` | 确认或无确认按钮选完后是否自动关闭弹层 |
| maxDays | `number` | `-1` | 多选最大天数或区间最大跨度天数（`-1` 不限） |
| showClear | `boolean` | `false` | 是否在头部显示清空按钮（弹窗与内联均生效） |
| zIndex | `number` | `0` | 弹层层级（`0` 由弹层栈自动分配） |
| haptic | `boolean` | `true` | 点选、切月与越限触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(value: boolean)` | 弹层显隐变化 |
| update:modelValue / update:value | `(value: string \| string[])` | 确认或无确认按钮选完时回写选中值 |
| select | `(date: string)` | 点击可用日期时触发 |
| change | `(value: string \| string[])` | 确认后（或无确认按钮选完时）触发 |
| confirm | `(value: string \| string[])` | 点击底部确认按钮时触发 |
| cancel | — | 点击关闭按钮并丢弃未确认选择时触发 |
| close | `(trigger: string)` | 关闭原因：`confirm-btn` / `close-btn` / `overlay` / `auto-close` / `shortcut` |
| panel-change | `(month: string)` | 切月或跳至今天时触发，格式 `YYYY-MM` |
| overlimit | `(maxDays: number)` | 超出 `maxDays` 上限时触发 |
| disabled-range | `(range: string[])` | 区间或快捷选项跨过禁用日期时触发 |
| clear | — | 点击清空按钮或调 `clear()` 时触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getValue(): string \| string[]` | 返回面板当前选中值（含未确认草稿） |
| `confirm()` | 确认当前选择，等同点击确认按钮 |
| `cancel()` | 取消并丢弃未确认草稿 |
| `prev()` | 翻到上一月 |
| `next()` | 翻到下一月 |
| `reset()` | 丢弃草稿并恢复为外部已确认值 |
| `clear()` | 清空当前草稿并触发 `clear` |
| `goToday()` | 滚动或翻页至今天所在月份（受边界钳位） |
