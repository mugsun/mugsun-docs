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
    v-model:value="inlineSingleVal"
    v-model:values="inlineMultiVals"
    :options="inlineOptions"
    :use-popup="false"
    :multiple="inlineMultiple"
    :options-height="220"
    :title="demoLocale == 'en-US' ? 'Region' : '常驻级联面板'"
    @change="onInlineChange"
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

const enAreaOptions = [
  { value: '110000', label: 'Beijing', parent: '' } as Record<string, any>,
  { value: '120000', label: 'Tianjin', parent: '' } as Record<string, any>,
  { value: '330000', label: 'Zhejiang', parent: '' } as Record<string, any>,
  { value: '110100', label: 'Beijing City', parent: '110000' } as Record<string, any>,
  { value: '120100', label: 'Tianjin City', parent: '120000' } as Record<string, any>,
  { value: '330100', label: 'Hangzhou', parent: '330000' } as Record<string, any>,
  { value: '330200', label: 'Ningbo', parent: '330000' } as Record<string, any>,
  { value: '110101', label: 'Dongcheng', parent: '110100' } as Record<string, any>,
  { value: '110105', label: 'Chaoyang', parent: '110100' } as Record<string, any>,
  { value: '110108', label: 'Haidian', parent: '110100' } as Record<string, any>,
  { value: '120101', label: 'Heping', parent: '120100' } as Record<string, any>,
  { value: '330102', label: 'Shangcheng', parent: '330100' } as Record<string, any>,
  { value: '330106', label: 'Xihu', parent: '330100' } as Record<string, any>,
  { value: '330203', label: 'Haishu', parent: '330200' } as Record<string, any>,
] as Record<string, any>[]

const demoLocale = ref<'zh-CN' | 'en-US'>('zh-CN')

const inlineMultiVals = ref<string[]>(['110101', '330106'])

const inlineMultiple = ref<boolean>(false)

const inlineOptions = computed((): Record<string, any>[] => {
  return demoLocale.value == 'en-US' ? enAreaOptions : areaOptions
})

const inlineSingleVal = ref<string>('330106')

function onInlineChange(valOrVals: any, labelOrLabels: any) : void {
  console.log('onInlineChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| options | `Record<string, any>[]` | `[]` | Flat nodes: value + label + parent (root parent = '') |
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
