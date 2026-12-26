---
title: Picker Selected 搜索选择
demo: pages/demo/form/picker-selected
---

# Picker Selected 搜索选择

`ms-picker-selected` 是弹层式搜索选择器，可以在本地过滤，也可以由使用它的页面异步搜索，支持单选和多选。

选中的值用 `v-model:value` 绑定，点击确定后才会更新。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <ms-picker-selected
    v-model:value="maxValue"
    :options="companies"
    :max="2"
    field-label="最多选 2 家"
    field-placeholder="请选择合作公司"
    title="最多选 2 家公司"
    @confirm="onMaxConfirm"
    @overlimit="onMaxOverlimit"
  />
  <ms-picker-selected
    :value="['1']"
    :options="companies"
    disabled
    field-label="禁用状态"
    field-placeholder="不可打开"
    :bordered="false"
    title="禁用选择"
  />
</template>

<script setup lang="ts">
const companies = [
  { id: '1', name: '示例科技（华南）有限公司' },
  { id: '2', name: '示例设计工作室' },
  { id: '3', name: '示例实业发展有限公司' },
  { id: '4', name: '星辰云算科技有限公司' },
  { id: '5', name: '示例供应链集团（暂停合作）', disabled: true },
  { id: '6', name: '云舟网络科技有限公司' },
  { id: '7', name: '清风贸易示例公司' },
  { id: '8', name: '晨光精密仪器示例厂' },
  { id: '9', name: '北辰电子科技示例公司' },
  { id: '10', name: '青禾文创示例工作室' },
] as Record<string, any>[]

const maxValue = ref(['1'] as string[])

function onMaxConfirm(ids: string[], _labels: string[]) : void {
  console.log('onMaxConfirm')
}

function onMaxOverlimit(limit: number) : void {
  console.log('onMaxOverlimit')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | 选项列表，值和文字的字段名由 `valueKey` 和 `labelKey` 指定 |
| value | `string[]` | `[]` | 选中项的值，可用 `v-model:value` |
| visible | `boolean` | `false` | 是否显示 |
| title | `string` | `'请选择'` | 标题 |
| cancelText | `string` | `'取消'` | 取消按钮文案 |
| confirmText | `string` | `'确定'` | 确认按钮文案 |
| placeholder | `string` | `'搜索'` | 搜索框占位文字 |
| emptyText | `string` | `'暂无数据'` | 没有数据时的提示文字 |
| valueKey | `string` | `'id'` | 选项值字段名 |
| labelKey | `string` | `'name'` | 选项文字的字段名 |
| filterKey | `string` | `''` | 搜索时匹配的字段名，留空时用 `labelKey` |
| localSearch | `boolean` | `true` | 是否在本地筛选；设为 `false` 时在 `search` 事件里自行搜索并更新 `options` |
| multiple | `boolean` | `true` | 是否多选 |
| required | `boolean` | `false` | 单选时是否禁止取消已选中的项 |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `value: boolean` | 显示状态变化时触发，用于 `v-model:visible` |
| update:value | `ids: string[]` | 点击确定时触发，用于 `v-model:value` |
| search | `keyword: string` | 搜索框内容变化时触发，清空时 `keyword` 为空字符串 |
| change | `ids: string[], labels: string[]` | 在面板里选中或取消一项时触发，这时还没有确认 |
| confirm | `ids: string[], labels: string[]` | 点击确定时触发，参数是选中项的值和文字 |
| cancel | — | 点击取消时触发，面板上的选择恢复为 `value` |
| open | — | 面板打开时触发 |
| close | — | 面板关闭时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 触发元素，点击后打开面板 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `getLabels(): string[]` | 返回面板上当前选中项的文字 |
| `open()` | 打开面板，禁用时无效 |
| `close()` | 关闭面板 |
