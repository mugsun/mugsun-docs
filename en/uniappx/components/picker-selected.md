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
    ref="localPickerRef"
    v-model:visible="localVisible"
    v-model:value="localValue"
    :options="companies"
    title="合作公司（多选）"
    @confirm="onLocalConfirm"
  />
  <ms-picker-selected
    v-model:visible="remoteVisible"
    v-model:value="remoteValue"
    :options="remoteOptions"
    :local-search="false"
    title="异步搜索公司"
    placeholder="输入关键词如 深圳 / 上海"
    @search="onRemoteSearch"
    @confirm="onRemoteConfirm"
  />
  <ms-picker-selected
    v-model:visible="singleVisible"
    v-model:value="singleValue"
    :options="companies"
    :multiple="false"
    required
    title="单选必选公司"
    @confirm="onSingleConfirm"
  />
</template>

<script setup lang="ts">
const companies = [
  { id: '1', name: '广州信瑞化妆品公司' },
  { id: '2', name: '深圳市创明展览设计有限公司' },
  { id: '3', name: '上海盟威实业发展有限公司' },
  { id: '4', name: '国都期货有限公司' },
  { id: '5', name: '山西宇达集团' },
  { id: '6', name: '博达网络有限公司' },
  { id: '7', name: '新贸易有限公司' },
  { id: '8', name: '东莞市东辉仪器有限公司' },
  { id: '9', name: '古兰电子科技有限责任公司' },
  { id: '10', name: '邦达礼品公司' },
] as Record<string, any>[]

const localValue = ref(['2', '8'] as string[])

const localVisible = ref(false)

const remoteOptions = ref([] as Record<string, any>[])

const remoteValue = ref([] as string[])

const remoteVisible = ref(false)

const singleValue = ref(['4'] as string[])

const singleVisible = ref(false)

function onLocalConfirm(ids: string[], labels: string[]) : void {
  console.log('onLocalConfirm')
}

function onRemoteSearch(keyword: string) : void {
  console.log('onRemoteSearch')
}

function onRemoteConfirm(ids: string[], labels: string[]) : void {
  console.log('onRemoteConfirm')
}

function onSingleConfirm(ids: string[], labels: string[]) : void {
  console.log('onSingleConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `UTSJSONObject[]` | `[]` | Options; `valueKey` and `labelKey` name the value and text fields |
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
