---
title: More
demo: pages/demo/nav/more
---

# More

`ms-more` collapses content taller than the collapsed limit and lets users expand or collapse it. Short content renders as is without the action bar or fade mask.

When `opened` is omitted, the component manages its own state; use `v-model:opened` for two-way binding.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础用法 -->
  <ms-more v-model:opened="baseOpened" @change="onBaseChange">
    <ms-paragraph :content="longText" />
  </ms-more>
  <ms-more>
    <ms-paragraph :content="shortText" />
  </ms-more>
  <!-- 收起高度与自定义操作 -->
  <ms-more v-model:opened="smOpened" collapsed-size="sm" @change="onSmChange">
    <ms-paragraph :content="longText" />
  </ms-more>
  <ms-more
    v-model:opened="customOpened"
    :collapsed-height="96"
    :show-icon="false"
    @change="onCustomChange"
  >
    <ms-paragraph :content="longText" />
    <template #action>
      <ms-button size="sm" theme="primary" variant="text">
        {{ customOpened ? '收起全文' : '查看全文' }}
      </ms-button>
    </template>
  </ms-more>
  <!-- 禁用状态 -->
  <ms-more :opened="false" disabled expand-text="暂不可展开" @click="onDisabledLeak" @change="onDisabledLeak">
    <ms-paragraph :content="longText" />
  </ms-more>
</template>

<script setup lang="ts">
const baseOpened = ref(false)

const customOpened = ref(false)

const longText =

const shortText = '内容不超过收起高度时原样显示，不出现展开按钮。'

const smOpened = ref(false)

function onBaseChange(opened: boolean) : void {
  console.log('onBaseChange')
}

function onSmChange(opened: boolean) : void {
  console.log('onSmChange')
}

function onCustomChange(opened: boolean) : void {
  console.log('onCustomChange')
}

function onDisabledLeak() : void {
  console.log('onDisabledLeak')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| opened | `boolean` | `false` | Whether the content is expanded; supports `v-model:opened` and works uncontrolled when omitted |
| collapsedSize | `'sm' \| 'md' \| 'lg'` | `'md'` | Visible height when collapsed: sm / md / lg |
| expandText | `string` | `'展开更多'` | Expand label; the default is Chinese for "Show more" |
| collapseText | `string` | `'收起'` | Collapse label; the default is Chinese for "Collapse" |
| disabled | `boolean` | `false` | Whether disabled |
| showAction | `boolean` | `true` | Whether to show expand/collapse actions |
| showIcon | `boolean` | `true` | Whether to show expand/collapse arrow |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:opened | `opened: boolean` | Fires when the expanded state changes; used by `v-model:opened` |
| change | `opened: boolean` | Fires when the action area is tapped; `opened` is the state after the toggle. Not fired while disabled |
| click | `opened: boolean` | Fires when the action area is tapped; `opened` is the state before the tap. Also fired while disabled |

## Slots

| Slot | Description |
| --- | --- |
| default | The content to collapse |
| action | Custom action area; the scoped value `opened` tells whether it is expanded |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `refresh()` | Re-measures content height to decide whether collapsing is needed; runs automatically on size changes |
