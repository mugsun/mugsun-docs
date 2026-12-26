---
title: Cascader
demo: pages/demo/form/cascader
---

# Cascader

`ms-cascader` is a cascading selector. Pass flat `options` (with value, label and parent) and choose level by level in a popup.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-cascader
    v-model:visible="stepVisible"
    v-model:value="stepValue"
    :options="areaOptions"
    title="请选择地址"
    @change="onStepChange"
    @pick="onStepPick"
  />
  <ms-cascader
    v-model:visible="tabVisible"
    :options="areaOptions"
    theme="tab"
    title="请选择地址"
    @change="onTabChange"
  />
  <ms-cascader
    v-model:visible="looseVisible"
    :options="areaOptions"
    check-strictly
    :close-btn="false"
    title="任意级可选"
    @change="onLooseChange"
  />
</template>

<script setup lang="ts">
const areaOptions = [
  { value: '110000', label: '北京市', parent: '' } as Record<string, any>,
  { value: '120000', label: '天津市', parent: '' } as Record<string, any>,
  { value: '330000', label: '浙江省', parent: '' } as Record<string, any>,
  { value: '110100', label: '北京市', parent: '110000' } as Record<string, any>,
  { value: '120100', label: '天津市', parent: '120000' } as Record<string, any>,
  { value: '330100', label: '杭州市', parent: '330000' } as Record<string, any>,
  { value: '330200', label: '宁波市', parent: '330000' } as Record<string, any>,
  { value: '110101', label: '东城区', parent: '110100' } as Record<string, any>,
  { value: '110105', label: '朝阳区', parent: '110100' } as Record<string, any>,
  { value: '110108', label: '海淀区', parent: '110100' } as Record<string, any>,
  { value: '120101', label: '和平区', parent: '120100' } as Record<string, any>,
  { value: '330102', label: '上城区', parent: '330100' } as Record<string, any>,
  { value: '330106', label: '西湖区', parent: '330100' } as Record<string, any>,
  { value: '330203', label: '海曙区', parent: '330200' } as Record<string, any>,
] as Record<string, any>[]

const looseVisible = ref(false)

const stepValue = ref('110105')

const stepVisible = ref(false)

const tabVisible = ref(false)

function onStepChange(value: string, label: string) : void {
  console.log('onStepChange')
}

function onStepPick(_value: string, label: string, level: number) : void {
  console.log('onStepPick')
}

function onTabChange(_value: string, label: string) : void {
  console.log('onTabChange')
}

function onLooseChange(_value: string, label: string) : void {
  console.log('onLooseChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `UTSJSONObject[]` | `[]` | Flat nodes: value + label + parent (root parent = '') |
| value | `string` | `''` | Selected leaf value. Works with `v-model:value` |
| visible | `boolean` | `false` | Whether visible |
| title | `string` | `''` | Popup title |
| placeholder | `string` | `'选择选项'` | Placeholder text for unselected steps; the default is Chinese for "Select an option" |
| theme | `string` | `'step'` | Display style: step / tab |
| subTitles | `string[]` | `[]` | Subtitle per level |
| checkStrictly | `boolean` | `false` | Allows picking any level; a confirm button appears in the header |
| closeBtn | `boolean` | `true` | Whether to show the close button |
| optionsHeight | `number` | `280` | Options area height (px) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires with `false` when the popup closes; used by `v-model:visible` |
| update:value | `value: string` | Fires when selection completes; used by `v-model:value` |
| change | `value: string, label: string` | Fires when the selection is complete; `value` is the picked node's value and `label` is the path of level names joined with ` / ` |
| pick | `value: string, label: string, level: number` | Fires when an option at any level is tapped; `level` is the index of that level. Disabled options do not fire it |
| close | — | Fires when the popup closes |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getLabel(): string` | Returns the names along the current path, joined with ` / ` |
| `confirm()` | Completes the selection with the current path, same as tapping confirm |
