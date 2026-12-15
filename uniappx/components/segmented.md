---
title: Segmented 分段
demo: pages/demo/nav/segmented
---

# Segmented 分段

`ms-segmented` 是分段控制器，选项由 `options` 生成，选中项的下标用 `v-model:value` 绑定。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `number` | `0` | 选中项的下标，可用 `v-model:value` |
| options | `(string \| Record<string, any>)[]` | `[]` | 选项列表，每项可直接写字符串，或传含 `label`、可选 `icon` 和 `disabled` 的对象 |
| block | `boolean` | `false` | 是否撑满父容器的宽度并平分各项 |
| disabled | `boolean` | `false` | 是否禁用整个组件 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `index: number` | 选中项变化时触发，`index` 是新选中项的下标 |
| update:value | `index: number` | 选中项变化时触发，用于 `v-model:value` |
