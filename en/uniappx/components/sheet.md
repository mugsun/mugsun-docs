---
title: Sheet
demo: pages/demo/basic/sheet
---

# Sheet

`ms-sheet` is a card-like container with configurable background, corner radius, padding and margin, plus an optional border and shadow.

With `url` set, a tap navigates to that page; without it, a tap fires the `click` event.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-sheet radius="lg" padding="md">
    <ms-sheet bordered radius="md">
      <ms-text>描边中圆角容器</ms-text>
    </ms-sheet>
    <view>
      <ms-sheet variant="muted" radius="lg">
        <ms-text>浅灰底面容器</ms-text>
      </ms-sheet>
    </view>
    <view>
      <ms-sheet variant="primary" radius="lg" shadow>
        <text>主色高亮容器</text>
      </ms-sheet>
    </view>
  </ms-sheet>
  <ms-sheet radius="lg" padding="md">
    <ms-sheet radius="lg" bordered :loading="loading">
      <ms-text>加载中状态下自动覆盖半透明遮罩</ms-text>
    </ms-sheet>
    <view>
      <ms-button size="sm" variant="outline" @click="toggleLoading">
        {{ loading ? '结束加载' : '开始加载' }}
      </ms-button>
    </view>
    <view>
      <ms-sheet radius="lg" bordered pressable @click="onSheetClick">
        <ms-text>可点击容器（带按压态）</ms-text>
      </ms-sheet>
    </view>
  </ms-sheet>
  <ms-sheet shadow radius="lg" padding="none">
    <ms-cell-group>
      <ms-cell title="账号与安全" arrow />
      <ms-cell title="消息通知" note="已开启" arrow />
      <ms-cell title="隐私设置" arrow :bordered="false" />
    </ms-cell-group>
    <view>
      <ms-button theme="primary" block>保存设置</ms-button>
    </view>
  </ms-sheet>
</template>

<script setup lang="ts">
const loading = ref(true)

function toggleLoading(): void {
  loading.value = !loading.value
}

function onSheetClick() : void {
  console.log('onSheetClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| variant | `'default' \| 'muted' \| 'primary'` | `'default'` | Background: default / muted / primary |
| radius | `'md' \| 'lg'` | `'lg'` | Corner radius: md / lg |
| padding | `'none' \| 'md' \| 'lg'` | `'md'` | Padding: none / md / lg |
| margin | `'none' \| 'page'` | `'none'` | Margin: none / page (page margin) |
| bordered | `boolean` | `false` | Whether to show border |
| shadow | `boolean` | `false` | Whether to show a shadow |
| loading | `boolean` | `false` | Whether to show the loading state; taps are ignored while loading |
| url | `string` | `''` | Page path to navigate to on tap |
| pressable | `boolean` | `false` | Whether it has a pressed effect; always on when `url` is set |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap; not fired when `url` is set or while loading |

## Slots

| Slot | Description |
| --- | --- |
| default | Container content |
