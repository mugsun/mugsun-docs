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
    :title="demoLocale == 'en-US' ? 'Request Log' : '请求记录'"
    host="https://api.example.com"
    :entries="entries"
    :show-env="false"
    @clear="onClear"
    @copy="onCopy"
    @entry-click="onEntry"
  />
  <!-- 环境信息与折叠态 -->
  <ms-devtool />
  <ms-devtool v-model:open="envOpen" title="环境信息" host="https://api.example.com" :entries="envEntries" :max-height="120" @clear="onClearEnv" />
  <ms-devtool v-model:open="foldOpen" title="默认折叠" :entries="foldEntries" :show-env="false" @clear="onClearFold" />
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

const demoLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const entries = ref([
  entry('/app/home', '200', '128 ms', 'ok'),
  entry('/app/todos', '200', '96 ms', 'ok'),
  entry('/app/inbox', '401', '42 ms', 'unauthorized'),
] as Record<string, any>[])

const envEntries = ref([
  entry('/app/config', '200', '64 ms', 'ok'),
  entry('/app/version', '200', '28 ms', 'ok'),
] as Record<string, any>[])

const envOpen = ref(true)

const foldEntries = ref([
  entry('/app/sync', '200', '82 ms', 'ok'),
] as Record<string, any>[])

const foldOpen = ref(false)

const mainOpen = ref(true)

function onClear(_payload: Record<string, any>) : void {
  console.log('onClear')
}

function onCopy(payload: Record<string, any>) : void {
  console.log('onCopy')
}

function onEntry(payload: Record<string, any>) : void {
  console.log('onEntry')
}

function onClearEnv(_payload: Record<string, any>) : void {
  console.log('onClearEnv')
}

function onClearFold(_payload: Record<string, any>) : void {
  console.log('onClearFold')
}
</script>
```
<!-- demo-snippets:end -->

## Inspect runtime diagnostics {#diagnostics}

Diagnostics are off by default. After the user consents, enable recording with `configureMsDiagnostics` and filter events by level in the diagnostics tab.

```ts
import { configureMsDiagnostics } from '@/uni_modules/ms-ui/common/diagnostics'

configureMsDiagnostics({ enabled: true })
```

Revoking consent clears the records. Use `getMsDiagnostics()` to inspect events in development and keep the debug panel out of production pages.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `'调试面板'` | Title; the default is Chinese for "Debug panel" |
| host | `string` | `''` | Request host; hidden when empty |
| entries | `Record<string, any>[]` | `[]` | Log entries; each item supports api / status / time / result |
| open | `boolean` | `false` | Whether expanded; works with `v-model:open` |
| showEnv | `boolean` | `true` | Whether to show environment info |
| maxHeight | `number` | `220` | Maximum height of the log area (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:open | `value: boolean` | Fires when the title bar is tapped to toggle the panel; used by `v-model:open` |
| clear | `payload: Record<string, any>` | Fires when the clear button is tapped; `payload.count` is the current number of entries. The page clears the entries itself |
| entry-click | `payload: Record<string, any>` | Fires when an entry is tapped; `payload` has `index`, `api` and `status` |
