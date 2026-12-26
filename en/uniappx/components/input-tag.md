---
title: Input Tag
demo: pages/demo/form/input-tag
---

# Input Tag

`ms-input-tag` is a tag input. Press Enter or tap the button to add a tag; tap the close icon on a tag to remove it.

Inside `ms-form-item` with side labels or inside a card group, the border and background are hidden automatically. Set `field-box="show"` on the form or item to keep them.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 标签在外 / 在内 -->
  <ms-input-tag
    v-model="outsideTags"
    :separators="tagSeparators"
    placeholder="输入或逗号添加"
    @add="onAdd"
    @remove="onRemove"
  />
  <ms-input-tag
    v-model="insideTags"
    position="inside"
    placeholder="继续输入标签"
    @add="onAdd"
    @remove="onRemove"
  />
  <!-- 上限与无按钮 -->
  <ms-input-tag
    v-model="limitTags"
    :max-count="3"
    show-count
    button-text="加入"
    placeholder="最多添加 3 个"
    @add="onAdd"
    @remove="onRemove"
    @exceed="onExceed"
  />
  <ms-input-tag
    v-model="noBtnTags"
    :show-button="false"
    placeholder="输入后回车确认"
    @add="onAdd"
    @remove="onRemove"
  />
  <ms-input-tag
    v-model="blurTags"
    clearable
    save-on-blur
    placeholder="失焦自动添加"
    @add="onAdd"
    @remove="onRemove"
    @clear="onClear"
  />
  <!-- 禁用态 -->
  <ms-input-tag v-model="disabledTags" disabled placeholder="已禁用" />
</template>

<script setup lang="ts">
const blurTags = ref(['设计系统', '蒸汽模式'] as string[])

const disabledTags = ref(['只读标签', '不可删除'] as string[])

const insideTags = ref(['前端', '后端', '测试'] as string[])

const limitTags = ref(['默认标签'] as string[])

const noBtnTags = ref([] as string[])

const outsideTags = ref(['产品', '设计'] as string[])

const tagSeparators = [',', '，'] as string[]

function onAdd(tag: string) : void {
  console.log('onAdd')
}

function onRemove(tag: string, index: number) : void {
  console.log('onRemove')
}

function onExceed(max: number) : void {
  console.log('onExceed')
}

function onClear() : void {
  console.log('onClear')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string[]` | `[]` | Bound value (v-model) |
| placeholder | `string` | `'输入后回车添加'` | Placeholder; the default is Chinese for "Type and press Enter to add" |
| position | `string` | `'outside'` | Tag position: `outside` shows tags outside the input, `inside` shows them inside it |
| showButton | `boolean` | `true` | Whether to show the add button; hidden when `position` is `inside` |
| buttonText | `string` | `'添加'` | Button label; the default is Chinese for "Add" |
| maxCount | `number` | `-1` | Maximum number of tags; `-1` for no limit |
| disabled | `boolean` | `false` | Whether disabled |
| confirmType | `string` | `'done'` | Keyboard confirm-key type |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string[]` | Fires when the tag list changes; used by `v-model` |
| change | `value: string[]` | Fires when the tag list changes; `value` holds all tags |
| add | `tag: string` | Fires after a tag is added; empty or duplicate input is not added |
| remove | `tag: string, index: number` | Fires after a tag is removed, with the removed tag and its former index |
| exceed | `max: number` | Fires on an attempt to add a tag once `maxCount` is reached; `max` is the limit. The component shows no message, so handle it yourself |
