---
title: Picker Selected
demo: pages/demo/form/picker-selected
---

# Picker Selected

`ms-picker-selected` is a searchable picker in a popup. It filters locally or lets the page run an asynchronous search, and supports single and multiple selection.

Bind the selection with `v-model:value`; it updates only after OK is tapped.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | Options; `valueKey` and `labelKey` name the value and text fields |
| value | `string[]` | `[]` | Values of the selected options. Works with `v-model:value` |
| visible | `boolean` | `false` | Whether visible |
| title | `string` | `'请选择'` | Title; the default is Chinese for "Please select" |
| cancelText | `string` | `'取消'` | Cancel button label; the default is Chinese for "Cancel" |
| confirmText | `string` | `'确定'` | Confirm button label; the default is Chinese for "OK" |
| placeholder | `string` | `'搜索'` | Placeholder of the search box; the default is Chinese for "Search" |
| emptyText | `string` | `'暂无数据'` | Text shown when there is no data; the default is Chinese for "No data" |
| valueKey | `string` | `'id'` | Option value field name |
| labelKey | `string` | `'name'` | Field name of the option text |
| filterKey | `string` | `''` | Field matched by the search; `labelKey` when empty |
| localSearch | `boolean` | `true` | Whether to filter locally; with `false`, run the search yourself in the `search` event and update `options` |
| multiple | `boolean` | `true` | Whether multiple |
| required | `boolean` | `false` | In single selection, whether the selected option cannot be cleared |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the panel opens or closes; used by `v-model:visible` |
| update:value | `ids: string[]` | Fires when OK is tapped; used by `v-model:value` |
| search | `keyword: string` | Fires when the search text changes; `keyword` is an empty string when cleared |
| change | `ids: string[], labels: string[]` | Fires when an option is selected or cleared in the panel; nothing is confirmed yet |
| confirm | `ids: string[], labels: string[]` | Fires when OK is tapped, with the values and texts of the selected options |
| cancel | — | Fires when Cancel is tapped; the panel returns to `value` |
| open | — | Fires when the panel opens |
| close | — | Fires when the panel closes |

## Slots

| Slot | Description |
| --- | --- |
| default | Trigger element that opens the panel on tap |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getLabels(): string[]` | Returns the texts of the options currently selected in the panel |
| `open()` | Opens the panel; does nothing while disabled |
| `close()` | Closes the panel |
