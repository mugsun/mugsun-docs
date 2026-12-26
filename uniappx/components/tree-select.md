---
title: Tree Select 树选择
demo: pages/demo/display/tree-select
---

# Tree Select 树选择

`ms-tree-select` 是多列树形选择器，按 `options` 的层级显示 2 到 3 列，前面的列逐级选择，最后一列是选项。

最后一列支持单选和多选。选中的路径用 `v-model:value` 绑定，多选时勾选的值用 `v-model:leafValues` 绑定。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | 选项数据，每项含 `label` 和 `value`，可选 `children` 和 `disabled` |
| value | `string[]` | `[]` | 各列选中的值组成的路径，可用 `v-model:value`；单选时最后一位是末列选中的值 |
| leafValues | `string[]` | `[]` | 多选时末列勾选的值，可用 `v-model:leafValues`；单选时不使用 |
| multiple | `boolean` | `false` | 末列是否多选 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `next: string[]` | 选中路径变化时触发，用于 `v-model:value` |
| update:leafValues | `next: string[]` | 多选时末列的勾选变化时触发，用于 `v-model:leafValues` |
| change | `next: string[]` | 点击选项时触发，`next` 是当前路径；单选时点击末列会包含末列的值，禁用的选项不触发 |
