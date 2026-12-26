---
title: Picker 选择器
demo: pages/demo/form/picker
---

# Picker 选择器

原生滚轮选择器，支持字符串简写、多列联动与禁用项自动回弹，传 `field-label` 即可一行生成表单选择行。

适合城市、学历、周期等固定选项；需要日期范围或关键词搜索时改用 [Picker Date](./picker-date) 或 [Picker Selected](./picker-selected)。

## 开箱表单行与弹层选择

在卡片表单里只需传入 `field-label` 即可自动渲染内置 `ms-cell` 触发行，无需手写外层点击壳：

```vue
<template>
  <ms-cell-group theme="card">
    <ms-picker
      v-model="cityValue"
      :options="cityOptions"
      field-label="所在城市"
      title="选择城市"
      placeholder="请选择"
      :bordered="false"
    />
  </ms-cell-group>
</template>

<script setup lang="ts">
const cityOptions = ['北京', '上海', '广州', '深圳', '杭州']
const cityValue = ref<number[]>([1])
</script>
```

## 多列、单位后缀与禁用项

通过 `column` 划分多列，标记 `disabled: true` 的项停滚后自动弹回最近可用项，`column-units` 仅用于滚轮展示后缀：

```vue
<template>
  <ms-picker
    v-model="slotValue"
    :options="slotOptions"
    :column-units="['年', '']"
    separator=" · "
    title="预约周期"
    @confirm="onConfirm"
  >
    <template #default="{ label }">
      <ms-cell title="预约周期" :note="label || '请选择'" arrow />
    </template>
  </ms-picker>
</template>

<script setup lang="ts">
const slotOptions: Record<string, any>[] = [
  { column: 0, label: '2025', value: '2025' },
  { column: 0, label: '2026', value: '2026' },
  { column: 1, label: '第一季度', value: 'q1' },
  { column: 1, label: '第二季度（已满）', value: 'q2', disabled: true },
  { column: 1, label: '第三季度', value: 'q3' },
]

const slotValue = ref<number[]>([1, 0])

function onConfirm(_indexes: number[], label: string): void {
  uni.showToast({ title: label, icon: 'none' })
}
</script>
```

## 内嵌滚轮模式

设 `:use-popup="false"` 改为内嵌滚轮；隐藏顶栏（`:header="false"`）时每次滚动即时写回 `v-model`。

```vue
<template>
  <ms-picker
    v-model="inlineValue"
    :options="['北京', '上海', '杭州']"
    :use-popup="false"
    :header="false"
    :item-height="36"
    :visible-item-count="3"
  />
</template>

<script setup lang="ts">
const inlineValue = ref<number[]>([1])
</script>
```

::: details 跨端提示与避坑
- 滚轮惯性滑动中点「确定」会自动等待 `@pickend` 落定后再提交（含 900ms 兜底），避免提交旧值。
- 小屏横屏视口高度低于 `460px` 时，可见行数自动收敛到 `3` 行，防止底部按钮被顶出屏幕。
- `column-units` 仅用于滚轮视觉展示，不会污染 `confirm`、`getLabel()` 或默认插槽返回的 `label`。
- 置于 `ms-form` 内时自动继承表单的 `disabled` 与 `readonly`，拦截弹层打开与内嵌滚动。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `(string \| number \| Record<string, any>)[]` | `[]` | 支持字符串简写或对象 `{ column, label, value, disabled? }` |
| modelValue / value | `number[]` | `[]` | 各列选中下标，支持 `v-model` 与 `v-model:value` |
| visible | `boolean` | `false` | 弹层显隐（`usePopup` 为 `true` 时生效），支持 `v-model:visible` |
| title | `string` | `''` | 顶部栏标题，留空时仅展示取消与确定 |
| cancelText | `string` | `'取消'` | 取消按钮文案（随语言自动切换） |
| confirmText | `string` | `'确定'` | 确定按钮文案（随语言自动切换） |
| header | `boolean` | `true` | 是否显示顶部栏 |
| itemHeight | `number` | `44` | 单项高度（px） |
| visibleItemCount | `number` | `5` | 可见选项数量 |
| usePopup | `boolean` | `true` | 是否使用底部弹层；`false` 为内嵌滚轮 |
| disabled | `boolean` | `false` | 是否禁用触发、打开与滚轮改值 |
| columnUnits | `string[]` | `[]` | 各列滚轮后缀单位（仅展示，不拼入结果标签） |
| separator | `string` | `' '` | 多列结果拼接分隔符 |
| fieldLabel | `string` | `''` | 传非空串且无默认插槽时自动渲染内置 `ms-cell` 触发行 |
| placeholder | `string` | `'请选择'` | 内置触发行未选占位文案 |
| bordered | `boolean` | `true` | 内置触发行是否显示底部分割线 |
| zIndex | `number` | `0` | 弹层层级（`0` 时由弹层栈自动分配） |
| haptic | `boolean` | `true` | 滚动切项与确认轻触觉反馈 |
| emptyText | `string` | `'暂无选项'` | 无选项时的空态文案 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue / update:value | `(indexes: number[])` | 确认选择后回写下标数组 |
| update:visible | `(value: boolean)` | 弹层显隐变化 |
| change | `(indexes: number[], label: string)` | 滚轮有效项变动时触发 |
| pick | `(column: number, index: number)` | 单列滚动变化时触发 |
| confirm | `(indexes: number[], label: string)` | 点击确定并落定后触发 |
| cancel | — | 点击取消时触发并恢复已确认值 |
| close | — | 弹层关闭时触发 |

## 插槽

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ label, value, disabled }` | 自定义触发区域（`usePopup` 为 `true` 时点击打开弹层） |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 打开底部选择器弹层 |
| `close()` | 关闭弹层 |
| `confirm()` | 确认当前滚轮选择并触发 `confirm` |
| `cancel()` | 取消并回滚至已确认值 |
| `getLabel(): string` | 获取当前滚轮按 `separator` 拼接的展示标签 |
| `getValues(): string[]` | 获取当前滚轮各列选中项的 `value` 数组 |
