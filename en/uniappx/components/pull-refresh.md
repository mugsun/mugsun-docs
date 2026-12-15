---
title: Pull Refresh
demo: pages/demo/feedback/pull-refresh
---

# Pull Refresh

`ms-pull-refresh` is a pull-to-refresh container built on `scroll-view`. Set a fixed `height` or enable `fill` to occupy the remaining height of its parent. The refresher area has no background so the page background shows through.

Bind the refreshing state with `v-model`. Pulling down sets it to `true` and fires `refresh`; set it back to `false` once the data has loaded and the indicator collapses.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础下拉 -->
  <ms-pull-refresh
    v-model="baseRefreshing"
    :height="200"
    @refresh="onBaseRefresh"
    @restore="onBaseRestore"
  >
    <view v-for="(row, idx) in baseRows" :key="row" :class="rowClass(idx, baseRows.length)">
      <text>{{ row }}</text>
    </view>
  </ms-pull-refresh>
  <!-- 自定义文案与插槽 -->
  <ms-pull-refresh
    v-model="textRefreshing"
    :height="148"
    :texts="customTexts"
    :success-duration="800"
    @refresh="onTextRefresh"
  >
    <view>
      <text>自定义各态提示文案，完成态停留 0.8s</text>
    </view>
    <view>
      <text>下拉体验自定义提示切换</text>
    </view>
  </ms-pull-refresh>
  <ms-pull-refresh v-model="customRefreshing" :height="140" :threshold="80" @refresh="onCustomRefresh">
    <template #refresher>
      <text>自定义下拉刷新指示器</text>
    </template>
    <view v-for="(row, idx) in customRows" :key="row" :class="rowClass(idx, customRows.length)">
      <text>{{ row }}</text>
    </view>
  </ms-pull-refresh>
</template>

<script setup lang="ts">
const baseRefreshing = ref(false)

const baseRows = ['列表项 1', '列表项 2', '列表项 3', '列表项 4', '列表项 5']

const customRefreshing = ref(false)

const customRows = ['自定义插槽 A（阈值 80px）', '自定义插槽 B', '自定义插槽 C']

const customTexts = [
  { status: 'idle', text: '继续下拉' } as Record<string, any>,
  { status: 'pulling', text: '再拉一点' } as Record<string, any>,
  { status: 'loosing', text: '松手即可' } as Record<string, any>,
  { status: 'refreshing', text: '正在更新…' } as Record<string, any>,
  { status: 'done', text: '更新完成' } as Record<string, any>,
] as Record<string, any>[]

function rowClass(index: number, total: number): string {
  return index == total - 1 ? 'demo-pr-row demo-pr-row--last' : 'demo-pr-row'
}

const textRefreshing = ref(false)

function onBaseRefresh() : void {
  console.log('onBaseRefresh')
}

function onBaseRestore() : void {
  console.log('onBaseRestore')
}

function onTextRefresh() : void {
  console.log('onTextRefresh')
}

function onCustomRefresh() : void {
  console.log('onCustomRefresh')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | Whether it is refreshing; set back to `false` when the data has loaded |
| disabled | `boolean` | `false` | Whether to disable pull-to-refresh |
| threshold | `number` | `60` | Pull distance that triggers a refresh (px); also the height of the indicator area |
| height | `number` | `360` | Container height (px); ignored when `fill` is `true` |
| fill | `boolean` | `false` | Uses `flex: 1` to fill the parent's remaining height (parent must be a fixed-height vertical flex container) |
| texts | `Record<string, any>[]` | `[]` | Custom indicator text per state; each item has `status` and `text`, with `status` one of pulling / loosing / refreshing / done |
| successDuration | `number` | `500` | How long the done message stays (ms) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: boolean` | Fires when the refreshing state changes; used by `v-model` |
| refresh | — | Fires on release after pulling past the threshold, and when `start()` is called; load your data here |
| pulling | `dy: number` | Fires while pulling; `dy` is the pull distance (px) |
| restore | — | Fires after the indicator has collapsed |
| scroll | `scrollTop: number` | Fires as the content scrolls; useful for driving navbar background and title transitions |
| scrolltolower | — | Fires when scrolled to the bottom; useful for loading the next page |

## Slots

| Slot | Description |
| --- | --- |
| default | List content |
| refresher | Custom indicator area; scoped values are `status` (current state) and `dy` (pull distance) |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `start()` | Starts a refresh, as if the user had pulled down |
| `stop()` | Ends the refresh and collapses the indicator |
| `getStatus(): string` | Returns the current state: idle / pulling / loosing / refreshing / done |
