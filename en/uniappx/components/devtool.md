---
title: Devtool
demo: pages/demo/media/devtool
---

# Devtool

`ms-devtool` is an in-page debug panel with a log list, environment info and a clear button, and it can be collapsed or expanded. Log entries are supplied by the page that uses it.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 请求记录 -->
  <ms-devtool
    v-model:open="mainOpen"
    title="请求记录"
    host="https://api.example.com"
    :entries="entries"
    :show-env="false"
    @clear="onClear"
    @entry-click="onEntry"
  />
  <!-- 环境信息与折叠态 -->
  <ms-devtool v-model:open="envOpen" title="环境信息" :entries="entries" :max-height="120" />
  <ms-devtool v-model:open="foldOpen" title="默认折叠" :entries="entries" :show-env="false" />
</template>

<script setup lang="ts">
function entry(api: string, status: string, time: string, result: string): Record<string, any> {
  const row: Record<string, any> = {}
  row['api'] = api
  row['status'] = status
  row['time'] = time
  row['result'] = result
  return row
}

const entries = ref([
  entry('/app/home', '200', '128 ms', 'ok'),
  entry('/app/todos', '200', '96 ms', 'ok'),
  entry('/app/inbox', '401', '42 ms', 'unauthorized'),
] as Record<string, any>[])

const envOpen = ref(true)

const foldOpen = ref(false)

const mainOpen = ref(true)

function onClear(_payload: Record<string, any>) : void {
  console.log('onClear')
}

function onEntry(payload: Record<string, any>) : void {
  console.log('onEntry')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `'调试面板'` | Title; the default is Chinese for "Debug panel" |
| host | `string` | `''` | Request host; hidden when empty |
| entries | `UTSJSONObject[]` | `[]` | Log entries; each item supports api / status / time / result |
| open | `boolean` | `false` | Whether expanded; works with `v-model:open` |
| showEnv | `boolean` | `true` | Whether to show environment info |
| maxHeight | `number` | `220` | Maximum height of the log area (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:open | `value: boolean` | Fires when the title bar is tapped to toggle the panel; used by `v-model:open` |
| clear | `payload: UTSJSONObject` | Fires when the clear button is tapped; `payload.count` is the current number of entries. The page clears the entries itself |
| entry-click | `payload: UTSJSONObject` | Fires when an entry is tapped; `payload` has `index`, `api` and `status` |
