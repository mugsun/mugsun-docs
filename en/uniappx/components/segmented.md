---
title: Segmented
demo: pages/demo/nav/segmented
---

# Segmented

`ms-segmented` is a segmented control. `options` defines the segments, and `v-model:value` binds the index of the selected one.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与通栏 -->
  <ms-segmented
    v-model:value="baseIndex"
    :options="baseOptions"
    @change="onBaseChange"
  />
  <ms-segmented
    v-model:value="blockIndex"
    :options="blockOptions"
    block
    @change="onBlockChange"
  />
  <ms-segmented
    v-model:value="fourIndex"
    :options="fourOptions"
    block
    @change="onFourChange"
  />
  <!-- 带图标与纯图标 -->
  <ms-segmented
    v-model:value="iconIndex"
    :options="iconOptions"
    block
    @change="onIconChange"
  />
  <ms-segmented
    v-model:value="pureIconIndex"
    :options="pureIconOptions"
    @change="onPureIconChange"
  />
  <!-- 尺寸 -->
  <ms-segmented v-model:value="sizeIndex" :options="baseOptions" size="sm" @change="onSizeChange" />
  <ms-segmented v-model:value="sizeIndex" :options="baseOptions" size="md" @change="onSizeChange" />
  <ms-segmented v-model:value="sizeIndex" :options="baseOptions" size="lg" block @change="onSizeChange" />
  <!-- 禁用态 -->
  <ms-segmented :options="baseOptions" :value="0" disabled />
  <ms-segmented
    v-model:value="statusIndex"
    :options="statusOptions"
    @change="onStatusChange"
  />
</template>

<script setup lang="ts">
const baseIndex = ref(0)

const baseOptions = ['日', '周', '月']

const blockIndex = ref(0)

const blockOptions = ['概览', '明细', '记录']

const fourIndex = ref(0)

const fourOptions = ['全部', '进行中', '已完成', '已关闭']

const iconIndex = ref(0)

const iconOptions = [
  { label: '消息', icon: 'inbox-line' } as Record<string, any>,
  { label: '应用', icon: 'apps-line' } as Record<string, any>,
] as Record<string, any>[]

const pureIconIndex = ref(0)

const pureIconOptions = [
  { label: '', icon: 'inbox-line' } as Record<string, any>,
  { label: '', icon: 'apps-line' } as Record<string, any>,
  { label: '', icon: 'settings-3-line' } as Record<string, any>,
] as Record<string, any>[]

const sizeIndex = ref(0)

const statusIndex = ref(0)

const statusOptions = [
  { label: '可选一' } as Record<string, any>,
  { label: '可选二' } as Record<string, any>,
  { label: '禁用', disabled: true } as Record<string, any>,
] as Record<string, any>[]

function onBaseChange(index: number) : void {
  console.log('onBaseChange')
}

function onBlockChange(index: number) : void {
  console.log('onBlockChange')
}

function onFourChange(index: number) : void {
  console.log('onFourChange')
}

function onIconChange(index: number) : void {
  console.log('onIconChange')
}

function onPureIconChange(index: number) : void {
  console.log('onPureIconChange')
}

function onSizeChange(index: number) : void {
  console.log('onSizeChange')
}

function onStatusChange(index: number) : void {
  console.log('onStatusChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `number` | `0` | Index of the selected segment. Works with `v-model:value` |
| options | `(string \| Record<string, any>)[]` | `[]` | Segments; each item can be a plain string or an object with `label` and optional `icon` and `disabled` |
| block | `boolean` | `false` | Whether to fill the parent width and size the segments equally |
| disabled | `boolean` | `false` | Whether to disable the whole control |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `index: number` | Fires when the selection changes; `index` is the newly selected segment |
| update:value | `index: number` | Fires when the selection changes; used by `v-model:value` |
