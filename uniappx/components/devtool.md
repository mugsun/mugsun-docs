---
title: Devtool 调试
demo: pages/demo/media/devtool
---

# Devtool 调试

`ms-devtool` 是页面内的调试面板，包含记录列表、环境信息和清空按钮，可在折叠和展开两种状态间切换。记录由使用它的页面传入。

## 基础用法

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

## 查看运行期诊断 {#diagnostics}

诊断默认关闭。获得用户同意后，用 `configureMsDiagnostics` 启用记录，在诊断页按级别筛选事件。

```ts
import { configureMsDiagnostics } from '@/uni_modules/ms-ui/common/diagnostics'

configureMsDiagnostics({ enabled: true })
```

撤回同意后会清空记录。开发时用 `getMsDiagnostics()` 读取当前事件，避免在生产页面暴露调试面板。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| title | `string` | `'调试面板'` | 标题 |
| host | `string` | `''` | 请求域名，留空不显示 |
| entries | `Record<string, any>[]` | `[]` | 记录列表，每项支持 api / status / time / result |
| open | `boolean` | `false` | 是否展开，可用 `v-model:open` |
| showEnv | `boolean` | `true` | 是否显示环境信息 |
| maxHeight | `number` | `220` | 记录区的最大高度（px） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:open | `value: boolean` | 点击标题栏切换展开状态时触发，用于 `v-model:open` |
| clear | `payload: Record<string, any>` | 点击清空按钮时触发，`payload.count` 是当前记录数；记录需要由页面自行清空 |
| entry-click | `payload: Record<string, any>` | 点击某条记录时触发，`payload` 含 `index`、`api` 和 `status` |
