---
title: Picker Selected
demo: pages/demo/form/picker-selected
---

# Picker Selected

Searchable bottom-sheet picker supporting local or debounced remote search, paginated load-more, single or multi-select limits, and a removable selected-chip strip.

Ideal for medium-to-large datasets such as accounts, assignees, and tags. For short fixed lists, use [Picker](./picker).

## Basic usage

The live phone preview shows multi-select caps, disabled options, and a disabled form trigger row:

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

## Remote search, pagination, and selected chips

Disable `local-search` to fetch matches inside `@search` with built-in debouncing, paginate via `@loadmore`, and customize rows through `#item`:

```vue
<template>
  <ms-picker-selected
    v-model="selectedIds"
    :options="remoteList"
    :local-search="false"
    :debounce="300"
    :loading="loading"
    :finished="finished"
    show-selected-bar
    field-label="Reviewers"
    title="Select Reviewers"
    @search="onRemoteSearch"
    @loadmore="onLoadMore"
  >
    <template #item="{ item, label }">
      <view>
        <text>{{ label }}</text>
        <text> · {{ item['dept'] }}</text>
      </view>
    </template>
  </ms-picker-selected>
</template>

<script setup lang="ts">
const selectedIds = ref<string[]>([])
const remoteList = ref<Record<string, any>[]>([])
const loading = ref(false)
const finished = ref(false)

function onRemoteSearch(keyword: string): void {
  loading.value = true
  setTimeout(() => {
    remoteList.value = [
      { id: 'u1', name: keyword ? keyword + ' - Alice' : 'Alice', dept: 'Engineering' },
      { id: 'u2', name: keyword ? keyword + ' - Evan' : 'Evan', dept: 'Product' },
    ]
    loading.value = false
    finished.value = true
  }, 200)
}

function onLoadMore(): void {
  if (loading.value || finished.value) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    finished.value = true
  }, 200)
}
</script>
```

::: details Cross-platform tips and gotchas
- App targets render rows inside a native recycling `<list-view>`, while Web and WeChat Mini Program use `<scroll-view>`.
- On iOS and Mini Program, soft-keyboard overlays automatically add bottom padding via `useKeyboard()`; Android relies on system `adjustResize` without double-subtracting height.
- Clearing the search keyword keeps the `<input>` mounted so the keyboard stays open; remote mode (`localSearch: false`) defaults to a `250ms` debounce.
- A bounded 500-entry label cache preserves display labels on the trigger row and chip bar even after remote filtering replaces `options`.
- Inside `ms-form`, `disabled` and `readonly` states are inherited automatically, and `required` blocks clearing the last item or confirming an empty selection.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | Option dataset; items accept `disabled: true` and custom fields |
| modelValue / value | `string[]` | `[]` | Selected IDs (`v-model` and `v-model:value`) |
| visible | `boolean` | `false` | Popup visibility (`v-model:visible`) |
| title | `string` | `'(localized)'` | Header title (auto-localized by locale) |
| cancelText | `string` | `'(localized)'` | Cancel button label (auto-localized by locale) |
| confirmText | `string` | `'(localized)'` | Confirm button label (auto-localized by locale) |
| showSearch | `boolean` | `true` | Shows the search bar |
| placeholder | `string` | `'(localized)'` | Search input placeholder (auto-localized) |
| emptyText | `string` | `'(localized)'` | Empty state message (auto-localized) |
| valueKey | `string` | `'id'` | Option ID field name |
| labelKey | `string` | `'name'` | Option display label field name |
| filterKey | `string` | `''` | Extra field matched during local search (defaults to `labelKey`) |
| localSearch | `boolean` | `true` | Filters `options` locally; `false` delegates filtering to `@search` |
| debounce | `number` | `-1` | Search debounce in ms (`< 0` resolves to `0ms` local, `250ms` remote) |
| finished | `boolean` | `false` | Marks end of remote pagination and stops emitting `loadmore` |
| finishedText | `string` | `'(localized)'` | Footer finished text (auto-localized) |
| multiple | `boolean` | `true` | Enables multi-selection |
| autoConfirm | `boolean` | `false` | Immediately confirms and closes on tap in single-select mode |
| max | `number` | `-1` | Maximum selectable count (`<= 0` for unlimited) |
| showFooter | `boolean` | `true` | Shows bottom count, Selected-only toggle, and Clear / Select All bar |
| showSelectedBar | `boolean` | `false` | Renders a horizontal removable chip strip for selected items |
| required | `boolean` | `false` | Prevents empty confirmation or removing the final selected item |
| disabled | `boolean` | `false` | Blocks opening and selection |
| fieldLabel | `string` | `''` | Renders a built-in `ms-cell` trigger row when no default slot is provided |
| fieldPlaceholder | `string` | `'(localized)'` | Placeholder for the built-in trigger row (auto-localized) |
| bordered | `boolean` | `true` | Shows bottom divider on the built-in trigger row |
| separator | `string` | `'\u3001'` | Join separator for confirmed labels on the built-in trigger row |
| loading | `boolean` | `false` | Remote search or pagination loading state |
| zIndex | `number` | `0` | Popup z-index (`0` auto-allocates from the layer stack) |
| haptic | `boolean` | `true` | Light haptic feedback on interactions |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `(value: boolean)` | Syncs popup visibility |
| update:modelValue / update:value | `(ids: string[])` | Syncs committed IDs on confirm |
| search | `(keyword: string)` | Fires on search input (debounced) or clear |
| change | `(ids: string[], labels: string[])` | Fires when panel selection changes before confirmation |
| confirm | `(ids: string[], labels: string[])` | Fires on Confirm or single-select `autoConfirm` |
| cancel | — | Fires on Cancel and restores committed values |
| open | — | Fires when the sheet opens |
| close | — | Fires when the sheet closes |
| overlimit | `(limit: number)` | Fires when attempting to exceed `max` |
| required-empty | — | Fires when `required` blocks clearing or empty confirm |
| loadmore | — | Fires when scrolling to bottom while not `loading` or `finished` |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | `{ labels, label, value, disabled }` | Custom trigger area |
| item | `{ item, label, selected }` | Custom option row content |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getLabels(): string[]` | Returns labels of the items currently selected in the panel |
| `open()` | Opens the sheet (no-op while disabled) |
| `close()` | Closes the sheet and discards unconfirmed changes |
| `clearAll()` | Clears current draft selection (blocked when `required` is `true`) |
| `selectAll()` | Selects all visible enabled rows up to `max` |
| `clearSearch()` | Clears search input and immediately emits `search('')` |
