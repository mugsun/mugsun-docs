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
  <!-- 基础与简易模式 -->
  <ms-pagination
    v-model:value="fullPage"
    :total="1000"
    show-prev-next
    @change="onFullChange"
  />
  <ms-pagination
    v-model:value="simplePage"
    :total="100"
    simple
    @change="onSimpleChange"
  />
  <!-- 快速跳转与每页条数 -->
  <ms-pagination
    v-model:value="jumpPage"
    :total="500"
    :page-size="20"
    show-prev-next
    show-jumper
    @change="onJumpChange"
  />
  <!-- 禁用状态 -->
  <ms-pagination
    :value="3"
    :total="50"
    show-jumper
    disabled
  />
</template>

<script setup lang="ts">
const fullPage = ref(5)

const jumpPage = ref(8)

const simplePage = ref(1)

function onFullChange(page: number) : void {
  console.log('onFullChange')
}

function onSimpleChange(page: number) : void {
  console.log('onSimpleChange')
}

function onJumpChange(page: number) : void {
  console.log('onJumpChange')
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
