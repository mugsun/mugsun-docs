---
title: Picker 选择器
demo: pages/demo/form/picker
---

# Picker 选择器

滚轮选择器，支持单列、多列底部弹层与内嵌滚轮模式。

## 弹层选择

默认从底部弹出，默认插槽作为触发元素，支持 `v-model:value` 双向回写。

```vue
<template>
  <ms-cell-group theme="card">
    <ms-picker
      v-model:value="cityValue"
      :options="cityOptions"
      title="选择城市"
      @confirm="onConfirm"
    >
      <ms-cell title="选择城市" :note="cityLabel" arrow :bordered="false" />
    </ms-picker>
  </ms-cell-group>
</template>

<script setup lang="ts">
const cityOptions = [
  { column: 0, label: '北京', value: 'bj' },
  { column: 0, label: '上海', value: 'sh' },
  { column: 0, label: '广州', value: 'gz' },
  { column: 0, label: '深圳', value: 'sz' },
] as Record<string, any>[]

const cityValue = ref<number[]>([1])
const cityLabel = ref('上海')

function onConfirm(_indexes: number[], label: string): void {
  cityLabel.value = label
}
</script>
```

## 多列选择

通过 `options` 中每项的 `column` 划分列下标，多列结果按空格拼接为 `label`。

```vue
<template>
  <ms-picker
    v-model:value="seasonValue"
    :options="seasonOptions"
    title="选择时间"
    @confirm="(_, label) => (seasonLabel = label)"
  >
    <ms-cell title="选择时间" :note="seasonLabel" arrow />
  </ms-picker>
</template>

<script setup lang="ts">
const seasonOptions = [
  { column: 0, label: '2025 年', value: '2025' },
  { column: 0, label: '2026 年', value: '2026' },
  { column: 1, label: '第一季度', value: 'q1' },
  { column: 1, label: '第二季度', value: 'q2' },
] as Record<string, any>[]

const seasonValue = ref<number[]>([0, 1])
const seasonLabel = ref('2025 年 第二季度')
</script>
```

## 内嵌与紧凑样式

设置 `:use-popup="false"` 改为内嵌滚轮，可结合 `header`、`item-height` 等定制高度。

```vue
<template>
  <ms-picker
    v-model:value="inlineValue"
    :options="cityOptions"
    :use-popup="false"
    :header="false"
    :item-height="36"
    :visible-item-count="3"
  />
</template>

<script setup lang="ts">
const cityOptions = [
  { column: 0, label: '北京', value: 'bj' },
  { column: 0, label: '上海', value: 'sh' },
  { column: 0, label: '杭州', value: 'hz' },
] as Record<string, any>[]

const inlineValue = ref<number[]>([1])
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | 扁平选项，每项含 `column`、`label`、`value` |
| value | `number[]` | `[]` | 各列选中项下标，支持 `v-model:value` |
| visible | `boolean` | `false` | 弹层显隐（`usePopup` 为 `true` 时生效），支持 `v-model:visible` |
| title | `string` | `''` | 顶部标题，留空时仅展示取消与确定 |
| cancelText | `string` | `'取消'` | 取消按钮文案 |
| confirmText | `string` | `'确定'` | 确定按钮文案 |
| header | `boolean` | `true` | 是否显示顶部栏 |
| itemHeight | `number` | `44` | 单项高度（px） |
| visibleItemCount | `number` | `5` | 可见选项数量 |
| usePopup | `boolean` | `true` | 是否使用底部弹层；`false` 为内嵌滚轮 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `(indexes: number[])` | 确认选择后回写，用于 `v-model:value` |
| update:visible | `(value: boolean)` | 弹层显隐变化，用于 `v-model:visible` |
| change | `(indexes: number[], label: string)` | 滚轮变动时触发 |
| pick | `(column: number, index: number)` | 单列滚动变化时触发 |
| confirm | `(indexes: number[], label: string)` | 点击确定时触发 |
| cancel | — | 点击取消时触发，恢复为已确认值 |
| close | — | 弹层关闭时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 触发区域，`usePopup` 为 `true` 时点击打开弹层 |

## 方法

通过组件 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `open()` | 打开底部选择器弹层 |
| `close()` | 关闭弹层 |
| `confirm()` | 确认当前滚轮选择并触发 `confirm` |
| `cancel()` | 取消并回滚至当前 `value` |
| `getLabel(): string` | 获取当前滚轮拼接标签 |
