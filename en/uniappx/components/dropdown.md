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
  <!-- 商品筛选（单选与多选） -->
  <ms-dropdown
    :options="singleOptions"
    @change="onSingleChange"
  />
  <ms-dropdown
    :menus="multiMenus"
    :options="multiOptions"
    :height="300"
    @change="onMultiChange"
  />
  <!-- 多列分栏与自定义面板 -->
  <ms-dropdown
    :menus="columnMenus"
    :options="columnOptions"
    :height="300"
    @change="onColumnChange"
  />
  <ms-dropdown
    :menus="customMenus"
    :options="emptyOptions"
    :height="240"
  >
    <template #panel="{ menu, close }">
      <view>
        <text>{{ menu != null ? menu.label : '价格区间' }}（元）</text>
        <view>
          <view
            v-for="tier in priceTiers"
            :key="tier"
          >
            <ms-button
              size="sm"
              :theme="selectedPrice == tier ? 'primary' : 'default'"
              :variant="selectedPrice == tier ? 'solid' : 'outline'"
              @click="pickPrice(tier, close)"
            >
              {{ tier }}
            </ms-button>
          </view>
        </view>
      </view>
    </template>
  </ms-dropdown>
</template>

<script setup lang="ts">
const columnMenus = [
  { label: '热门品牌', multiple: true, columns: 3 } as Record<string, any>,
  { label: '发货地', columns: 2 } as Record<string, any>,
] as Record<string, any>[]

const columnOptions = [
  { menu: 0, label: '山野咖啡', value: 'b1' } as Record<string, any>,
  { menu: 0, label: '晨光烘焙', value: 'b2' } as Record<string, any>,
  { menu: 0, label: '素年器物', value: 'b3' } as Record<string, any>,
  { menu: 0, label: '晴空茶研', value: 'b4' } as Record<string, any>,
  { menu: 0, label: '云舍家居', value: 'b5' } as Record<string, any>,
  { menu: 0, label: '极简工坊', value: 'b6' } as Record<string, any>,
  { menu: 1, label: '杭州直发', value: 'hz' } as Record<string, any>,
  { menu: 1, label: '上海保税', value: 'sh' } as Record<string, any>,
] as Record<string, any>[]

const customMenus = computed((): Record<string, any>[] => {
  const lbl = selectedPrice.value == '不限' ? '价格区间' : '价格 · ' + selectedPrice.value
  return [{ label: lbl } as Record<string, any>] as Record<string, any>[]
})

const emptyOptions = [] as Record<string, any>[]

const multiMenus = [
  { label: '服务保障', multiple: true } as Record<string, any>,
  { label: '配送时效', multiple: true, columns: 2 } as Record<string, any>,
] as Record<string, any>[]

const multiOptions = [
  { menu: 0, label: '七天无理由退换', value: 'return7', checked: true } as Record<string, any>,
  { menu: 0, label: '正品险承保', value: 'authentic' } as Record<string, any>,
  { menu: 0, label: '极速退款', value: 'fast-refund' } as Record<string, any>,
  { menu: 1, label: '次日达', value: 'next-day', checked: true } as Record<string, any>,
  { menu: 1, label: '当日达', value: 'same-day' } as Record<string, any>,
  { menu: 1, label: '门店自提', value: 'pickup' } as Record<string, any>,
  { menu: 1, label: '包邮免运', value: 'free-ship' } as Record<string, any>,
] as Record<string, any>[]

const priceTiers = ['不限', '0-99', '100-299', '300-599', '600 以上']

const selectedPrice = ref('不限')

const singleOptions = [
  { menu: 0, label: '全部商品', value: 'all' } as Record<string, any>,
  { menu: 0, label: '应季新品', value: 'new' } as Record<string, any>,
  { menu: 0, label: '热销榜单', value: 'hot' } as Record<string, any>,
  { menu: 1, label: '综合排序', value: 'default', checked: true } as Record<string, any>,
  { menu: 1, label: '价格从低到高', value: 'price-asc' } as Record<string, any>,
  { menu: 1, label: '销量优先', value: 'sales' } as Record<string, any>,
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

function pickPrice(arg: any) : void {
  console.log('pickPrice')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| menus | `Record<string, any>[]` | `[]` | Menus: label / multiple / columns(1-3) / disabled |
| options | `Record<string, any>[]` | `[]` | Flat options: menu(index) / label / value / disabled / checked |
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
