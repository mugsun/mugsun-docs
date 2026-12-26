---
title: Dropdown
demo: pages/demo/nav/dropdown
---

# Dropdown

`ms-dropdown` is a dropdown filter menu. `menus` defines the menu bar and `options` holds every option, each pointing to its menu through `menu`.

A single-select menu closes as soon as an option is picked and updates the bar title; a multi-select menu commits when the confirm button at the bottom is tapped.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 单选与多选 -->
  <ms-dropdown
    :menus="singleMenus"
    :options="singleOptions"
    :height="280"
    @change="onSingleChange"
  />
  <ms-dropdown
    :menus="multiMenus"
    :options="multiOptions"
    :height="300"
    @change="onMultiChange"
  />
  <!-- 多列分栏 -->
  <ms-dropdown
    :menus="columnMenus"
    :options="columnOptions"
    :height="300"
    @change="onColumnChange"
  />
  <!-- 禁用与无遮罩 -->
  <ms-dropdown
    :menus="disabledMenus"
    :options="disabledOptions"
    :height="240"
  />
  <ms-dropdown
    :menus="singleMenus"
    :options="singleOptions"
    :height="220"
    :show-overlay="false"
  />
  <!-- 方法调用 -->
  <ms-dropdown
    ref="ctrlDropdown"
    :menus="singleMenus"
    :options="singleOptions"
    :height="240"
  />
</template>

<script setup lang="ts">
const columnMenus = [
  { label: '三列多选', multiple: true, columns: 3 } as Record<string, any>,
  { label: '双列单选', columns: 2 } as Record<string, any>,
] as Record<string, any>[]

const columnOptions = [
  { menu: 0, label: '一', value: 'c1', checked: true } as Record<string, any>,
  { menu: 0, label: '二', value: 'c2' } as Record<string, any>,
  { menu: 0, label: '三', value: 'c3' } as Record<string, any>,
  { menu: 0, label: '四', value: 'c4' } as Record<string, any>,
  { menu: 0, label: '五', value: 'c5' } as Record<string, any>,
  { menu: 0, label: '六', value: 'c6' } as Record<string, any>,
  { menu: 1, label: '左列', value: 'l1', checked: true } as Record<string, any>,
  { menu: 1, label: '右列', value: 'r1' } as Record<string, any>,
] as Record<string, any>[]

const disabledMenus = [
  { label: '可选菜单' } as Record<string, any>,
  { label: '停用菜单', disabled: true } as Record<string, any>,
] as Record<string, any>[]

const disabledOptions = [
  { menu: 0, label: '可选项', value: 'ok', checked: true } as Record<string, any>,
  { menu: 0, label: '禁用选项', value: 'no', disabled: true } as Record<string, any>,
  { menu: 1, label: '不会展开', value: 'x' } as Record<string, any>,
] as Record<string, any>[]

const multiMenus = [
  { label: '单列多选', multiple: true } as Record<string, any>,
  { label: '双列多选', multiple: true, columns: 2 } as Record<string, any>,
] as Record<string, any>[]

const multiOptions = [
  { menu: 0, label: '选项一', value: 'm1', checked: true } as Record<string, any>,
  { menu: 0, label: '选项二', value: 'm2' } as Record<string, any>,
  { menu: 0, label: '选项三', value: 'm3' } as Record<string, any>,
  { menu: 1, label: '双列一', value: 'd1', checked: true } as Record<string, any>,
  { menu: 1, label: '双列二', value: 'd2' } as Record<string, any>,
  { menu: 1, label: '双列三', value: 'd3' } as Record<string, any>,
  { menu: 1, label: '双列四', value: 'd4' } as Record<string, any>,
] as Record<string, any>[]

const singleMenus = [
  { label: '全部产品' } as Record<string, any>,
  { label: '默认排序' } as Record<string, any>,
] as Record<string, any>[]

const singleOptions = [
  { menu: 0, label: '全部产品', value: 'all', checked: true } as Record<string, any>,
  { menu: 0, label: '最新产品', value: 'new' } as Record<string, any>,
  { menu: 0, label: '最火产品', value: 'hot' } as Record<string, any>,
  { menu: 1, label: '默认排序', value: 'default', checked: true } as Record<string, any>,
  { menu: 1, label: '价格从高到低', value: 'price' } as Record<string, any>,
] as Record<string, any>[]

function onSingleChange(index: number, values: string[]) : void {
  console.log('onSingleChange')
}

function onMultiChange(index: number, values: string[]) : void {
  console.log('onMultiChange')
}

function onColumnChange(index: number, values: string[]) : void {
  console.log('onColumnChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| menus | `UTSJSONObject[]` | `[]` | Menus: label / multiple / columns(1-3) / disabled |
| options | `UTSJSONObject[]` | `[]` | Flat options: menu(index) / label / value / disabled / checked |
| height | `number` | `320` | Total height the component occupies (px); the panel and overlay are drawn within it |
| showOverlay | `boolean` | `true` | Whether to show the overlay |
| closeOnClickOverlay | `boolean` | `true` | Whether tapping the overlay closes the panel |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `index: number, values: string[]` | Fires when the selection changes; `index` is the menu index and `values` holds that menu's selected values |
| open | `index: number` | Fires when a menu opens |
| close | `index: number` | Fires when a menu closes |
| confirm | `index: number, values: string[]` | Fires when confirm is tapped in a multi-select menu |
| reset | `index: number` | Fires when reset is tapped in a multi-select menu |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `close()` | Closes the open menu |
| `getValues(index: number): string[]` | Returns the selected values of the given menu |
