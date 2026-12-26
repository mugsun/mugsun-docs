---
title: Tree Select
demo: pages/demo/display/tree-select
---

# Tree Select

`ms-tree-select` is a multi-column tree selector. It shows 2 or 3 columns depending on the depth of `options`: the leading columns drill down level by level and the last one holds the options.

The last column supports single and multiple selection. Bind the selected path with `v-model:value`, and the checked values in multiple mode with `v-model:leafValues`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 两列单选与禁用项 -->
  <ms-tree-select
    v-model:value="baseValue"
    :options="goodsOptions"
    @change="onBaseChange"
  />
  <!-- 末级多选（最多 2 项） -->
  <ms-tree-select
    ref="multiRef"
    v-model:value="multiPath"
    v-model:leaf-values="multiLeaves"
    :options="teamOptions"
    multiple
    :max="2"
    @update:leafValues="onMultiLeaves"
    @over-limit="onMultiOverLimit"
  />
  <!-- 三级地区联动 -->
  <ms-tree-select
    v-model:value="areaValue"
    :options="areaOptions"
    @change="onAreaChange"
  />
  <!-- 空状态与多语言 -->
  <ms-tree-select :options="emptyOptions" :height="140" />
</template>

<script setup lang="ts">
const areaOptions = [
  {
    label: '北京市',
    value: '110000',
    children: [
      {
        label: '北京市',
        value: '110100',
        children: [
          { label: '东城区', value: '110101' } as Record<string, any>,
          { label: '西城区', value: '110102' } as Record<string, any>,
          { label: '朝阳区', value: '110105' } as Record<string, any>,
        ] as Record<string, any>[],
      } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
  {
    label: '广东省',
    value: '440000',
    children: [
      {
        label: '广州市',
        value: '440100',
        children: [
          { label: '越秀区', value: '440104' } as Record<string, any>,
          { label: '天河区', value: '440106' } as Record<string, any>,
        ] as Record<string, any>[],
      } as Record<string, any>,
      {
        label: '深圳市',
        value: '440300',
        children: [
          { label: '福田区', value: '440304' } as Record<string, any>,
          { label: '南山区', value: '440305' } as Record<string, any>,
          { label: '盐田区', value: '440308', disabled: true } as Record<string, any>,
        ] as Record<string, any>[],
      } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
] as Record<string, any>[]

const areaValue = ref(['440000', '440300', '440305'] as string[])

const baseValue = ref(['digital', 'pad'] as string[])

const emptyOptions = [] as Record<string, any>[]

const goodsOptions = [
  {
    label: '数码',
    value: 'digital',
    children: [
      { label: '手机', value: 'phone' } as Record<string, any>,
      { label: '平板', value: 'pad' } as Record<string, any>,
      { label: '耳机', value: 'earphone' } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
  {
    label: '家电',
    value: 'home',
    children: [
      { label: '冰箱', value: 'fridge' } as Record<string, any>,
      { label: '空调', value: 'ac' } as Record<string, any>,
      { label: '洗衣机（缺货）', value: 'washer', disabled: true } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
  {
    label: '服饰',
    value: 'cloth',
    children: [
      { label: '外套', value: 'coat' } as Record<string, any>,
      { label: '鞋靴', value: 'shoes' } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
] as Record<string, any>[]

const multiPath = ref(['fe'] as string[])

const teamOptions = [
  {
    label: '前端',
    value: 'fe',
    children: [
      { label: '组件库', value: 'fe-ui' } as Record<string, any>,
      { label: '构建工具', value: 'fe-build' } as Record<string, any>,
      { label: '可视化', value: 'fe-chart' } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
  {
    label: '后端',
    value: 'be',
    children: [
      { label: '网关', value: 'be-gw' } as Record<string, any>,
      { label: '存储', value: 'be-store' } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
  {
    label: '设计',
    value: 'ui',
    children: [
      { label: '规范', value: 'ui-spec' } as Record<string, any>,
      { label: '插画', value: 'ui-art', disabled: true } as Record<string, any>,
    ] as Record<string, any>[],
  } as Record<string, any>,
] as Record<string, any>[]

function onBaseChange(next: string[]) : void {
  console.log('onBaseChange')
}

function onMultiLeaves(next: string[]) : void {
  console.log('onMultiLeaves')
}

function onMultiOverLimit(max: number) : void {
  console.log('onMultiOverLimit')
}

function onAreaChange(next: string[]) : void {
  console.log('onAreaChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | Options; each has `label` and `value`, plus optional `children` and `disabled` |
| value | `string[]` | `[]` | Path made of the value selected in each column. Works with `v-model:value`; in single mode the last entry is the value picked in the last column |
| leafValues | `string[]` | `[]` | Values checked in the last column in multiple mode. Works with `v-model:leafValues`; unused in single mode |
| multiple | `boolean` | `false` | Whether the last column allows multiple selection |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:value | `next: string[]` | Fires when the selected path changes; used by `v-model:value` |
| update:leafValues | `next: string[]` | Fires when the checked values of the last column change in multiple mode; used by `v-model:leafValues` |
| change | `next: string[]` | Fires when an option is tapped; `next` is the current path, including the last column's value when it is tapped in single mode. Disabled options do not fire it |
