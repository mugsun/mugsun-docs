---
title: Pagination
demo: pages/demo/nav/pagination
---

# Pagination

`ms-pagination` is a pager. It shows page-number buttons by default, and only Previous and Next in `simple` mode.

Bind the current page with `v-model:value`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认移动端分页 -->
  <ms-pagination
    v-model:value="simplePage"
    :total="200"
    @change="onSimpleChange"
  />
  <!-- 完整页码模式 -->
  <ms-pagination
    v-model:value="fullPage"
    mode="full"
    :total="1000"
    @change="onFullChange"
  />
  <ms-pagination
    v-model:value="fullPage"
    mode="full"
    :total="1000"
    show-prev-next
    @change="onFullChange"
  />
  <!-- 快速跳转与每页条数 -->
  <ms-pagination
    v-model:value="jumpPage"
    v-model:page-size="jumpPageSize"
    mode="full"
    :total="500"
    :page-size-options="[10, 20, 50]"
    show-prev-next
    show-jumper
    @change="onJumpChange"
  />
  <!-- 禁用与尺寸 -->
  <ms-pagination
    :value="3"
    :total="50"
    disabled
    @change="onDisabledChange"
  />
  <ms-pagination
    v-model:value="kbJumpPage"
    mode="full"
    size="sm"
    align="center"
    :total="120"
    :page-size="10"
    show-prev-next
    @change="onKbJumpChange"
  />
</template>

<script setup lang="ts">
const fullPage = ref(5)

const jumpPage = ref(8)

const kbJumpPage = ref(2)

const simplePage = ref(3)

function onSimpleChange(page: number) : void {
  console.log('onSimpleChange')
}

function onFullChange(page: number) : void {
  console.log('onFullChange')
}

function onJumpChange(page: number) : void {
  console.log('onJumpChange')
}

function onDisabledChange(page: number) : void {
  console.log('onDisabledChange')
}

function onKbJumpChange(page: number) : void {
  console.log('onKbJumpChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `number` | `1` | Current page, starting from 1. Works with `v-model:value` |
| total | `number` | `0` | Total count |
| pageSize | `number` | `10` | Page size |
| maxButtons | `number` | `3` | Maximum number of page buttons in the middle when there are many pages |
| minButtons | `number` | `5` | All page numbers are shown when the page count does not exceed this value |
| simple | `boolean` | `false` | Whether to use simple mode with only Previous and Next |
| showTotal | `boolean` | `true` | Whether to show total count |
| disabled | `boolean` | `false` | Whether disabled |
| showPrevNext | `boolean` | `false` | Whether to show Previous and Next buttons beside the page numbers |
| showJumper | `boolean` | `false` | Whether to show the jump-to-page input |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `page: number` | Fires when the page changes; `page` is the new page |
| update:value | `page: number` | Fires when the page changes; used by `v-model:value` |
