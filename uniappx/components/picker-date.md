---
title: Picker Date 日期
demo: pages/demo/form/picker-date
---

# Picker Date 日期

多精度日期与时间滚轮选择器，支持 `year` 到 `second` 与纯时间模式，内置上下界钳位、分钟步长对齐和「今天 / 此刻」跳转。

适合生日、预约时段与单点时间录入；需要跨天区间或多日点选时改用 [Calendar 日历](./calendar)。

## 基础用法

右侧手机演示弹层多精度选择、内嵌滚轮与紧凑无头栏三种用法：

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 弹层选择 -->
  <ms-picker-date
    v-model:value="dateText"
    title="选择日期"
    @confirm="onDateConfirm"
    @cancel="onDateCancel"
  >
    <ms-cell title="年月日" :note="dateText" arrow />
  </ms-picker-date>
  <ms-picker-date
    v-model:value="monthText"
    mode="month"
    title="选择月份"
  >
    <ms-cell title="年月" :note="monthText" arrow />
  </ms-picker-date>
  <ms-picker-date
    v-model:value="minuteText"
    mode="minute"
    title="选择时分"
  >
    <ms-cell title="年月日时分" :note="minuteText" arrow />
  </ms-picker-date>
  <!-- 内嵌滚轮 -->
  <ms-picker-date
    v-model:value="inlineText"
    mode="date"
    :start-year="2024"
    :end-year="2028"
    title="选择日期"
    :use-popup="false"
    @confirm="onInlineConfirm"
  />
  <!-- 紧凑无头部 -->
  <ms-picker-date
    v-model:value="compactText"
    mode="month"
    :header="false"
    :item-height="36"
    :visible-item-count="3"
    :use-popup="false"
  />
</template>

<script setup lang="ts">
const compactText = ref('2026-03')

const dateText = ref('2026-03-15')

const inlineText = ref('2026-03-15')

const minuteText = ref('2026-03-15 09:30')

const monthText = ref('2026-03')

function onDateConfirm(value: string) : void {
  console.log('onDateConfirm')
}

function onDateCancel() : void {
  console.log('onDateCancel')
}

function onInlineConfirm(value: string) : void {
  console.log('onInlineConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## 边界限制、纯时间与快捷跳转

传 `field-label` 即可生成表单行，配合边界钳位、分钟步长与 `show-today` 搭建预约选框：

```vue
<template>
  <ms-cell-group theme="card">
    <ms-picker-date
      v-model="bookingTime"
      mode="minute"
      min-date="2026-03-01 09:00"
      max-date="2026-06-30 18:00"
      :minute-step="15"
      show-today
      field-label="预约时间"
      title="选择预约时间"
      placeholder="请选择"
    />
    <ms-picker-date
      v-model="workHour"
      mode="time"
      min-date="08:30"
      max-date="21:30"
      :minute-step="10"
      format="HH:mm"
      field-label="值班时刻"
      title="选择时刻"
      :bordered="false"
    />
  </ms-cell-group>
</template>

<script setup lang="ts">
const bookingTime = ref('')
const workHour = ref('09:30')
</script>
```

::: details 跨端提示与避坑
- 日列固定渲染 31 项避免 iOS `picker-view` 动态改列重置，超当月天数置灰并自动回弹。
- 边界比较统一走 `Date.UTC` 消除夏令时偏差，步长跨界会自动进位或回落到合法分钟。
- 滚轮惯性滑动中会锁定确定按钮直至 `@pickend` 落定，内置 `1200ms` 兜底解锁防卡死。
- 视口高低于 `460px` 时可见行数自动收敛为 `3` 行；置于 `ms-form` 内继承禁用与只读。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue / value | `string` | `''` | 选中值，支持 `v-model` 与 `v-model:value`（兼容 ISO、斜杠与 `HH:mm`） |
| mode | `'year' \| 'month' \| 'date' \| 'hour' \| 'minute' \| 'second' \| 'time' \| 'time-second'` | `'date'` | 选择精度（含纯时间模式 `time` 与 `time-second`） |
| startYear | `number` | `2020` | 可选起始年份（设 `minDate` 时以其年份为准） |
| endYear | `number` | `2030` | 可选结束年份（设 `maxDate` 时以其年份为准） |
| minDate | `string` | `''` | 可选下界日期或时间串，越界自动钳位并置灰 |
| maxDate | `string` | `''` | 可选上界日期或时间串，越界自动钳位并置灰 |
| minuteStep | `number` | `1` | 分钟步长，对齐下上界自动进位或回落 |
| format | `string` | `''` | 自定义输出模板（支持 `YYYY`/`MM`/`DD`/`HH`/`mm`/`ss`），空串按 `mode` 输出 |
| formatter | `((type: string, value: number) => string) \| null` | `null` | 自定义单列选项展示文案 |
| filter | `((type: string, values: number[]) => number[]) \| null` | `null` | 自定义列选项过滤（如屏蔽非营业小时） |
| showToday | `boolean` | `false` | 顶栏是否显示「今天 / 此刻」一键跳转按钮 |
| todayText | `string` | `''` | 一键跳转按钮文案（留空按精度自动切换「今天」或「此刻」） |
| visible | `boolean` | `false` | 弹层显隐（`usePopup` 为 `true` 时有效），支持 `v-model:visible` |
| title | `string` | `''` | 顶部栏标题 |
| cancelText | `string` | `'取消'` | 取消按钮文字（随语言自动切换） |
| confirmText | `string` | `'确定'` | 确定按钮文字（随语言自动切换） |
| header | `boolean` | `true` | 是否显示顶部操作栏 |
| itemHeight | `number` | `44` | 单项高度（px） |
| visibleItemCount | `number` | `5` | 可见选项数量 |
| usePopup | `boolean` | `true` | 是否使用底部弹层；`false` 改为内嵌滚轮 |
| disabled | `boolean` | `false` | 是否禁用打开与滚轮交互 |
| fieldLabel | `string` | `''` | 传非空串且无默认插槽时自动渲染内置 `ms-cell` 触发行 |
| placeholder | `string` | `'请选择'` | 内置触发行未选占位文案（随语言自动切换） |
| bordered | `boolean` | `true` | 内置触发行是否显示底部分割线 |
| zIndex | `number` | `0` | 弹层层级（`0` 由弹层栈自动分配） |
| haptic | `boolean` | `true` | 滚轮切项与确认轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue / update:value | `(value: string)` | 点击确定后回写格式化值 |
| update:visible | `(value: boolean)` | 弹层显隐变化 |
| change | `(value: string)` | 滚轮滚动或一键跳转后触发（尚未确认） |
| pick | `(value: string)` | 与 `change` 同时触发，参数相同 |
| confirm | `(value: string)` | 点击确定时触发 |
| cancel | — | 点击取消并恢复已确认值时触发 |
| close | — | 弹层关闭时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ value, disabled }` | 自定义触发区域（`usePopup` 为 `true` 时生效） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getValue(): string` | 获取面板当前的格式化值 |
| `confirm()` | 确认当前选择并触发 `confirm` |
| `cancel()` | 取消并回滚至已确认值 |
| `open()` | 打开底部选择器弹层 |
| `close()` | 关闭弹层 |
| `goToday()` | 跳转到今天或此刻（自动受边界钳位） |
