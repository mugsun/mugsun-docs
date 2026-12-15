---
title: Drawer
demo: pages/demo/feedback/drawer
---

# Drawer

`ms-drawer` is a side drawer with a title, a scrollable menu list and a footer slot. It slides in from the left or right.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-drawer
    v-model:visible="showBase"
    title="菜单"
    :items="baseItems"
    @item-click="onPick"
  />
  <ms-drawer
    v-model:visible="showLeft"
    placement="left"
    title="快捷入口"
    :items="iconItems"
    @item-click="onPick"
  />
  <ms-drawer
    v-model:visible="showFooter"
    title="带底部操作栏"
    :items="baseItems"
    @item-click="onPick"
  >
    <ms-button size="md" theme="primary" block @click="showFooter = false">确定</ms-button>
  </ms-drawer>
</template>

<script setup lang="ts">
const baseItems = [
  { title: '菜单一' } as Record<string, any>,
  { title: '菜单二' } as Record<string, any>,
  { title: '菜单三' } as Record<string, any>,
  { title: '菜单四' } as Record<string, any>,
] as Record<string, any>[]

const iconItems = [
  { title: '首页', icon: 'home-3-line' } as Record<string, any>,
  { title: '消息', icon: 'notification-line' } as Record<string, any>,
  { title: '设置', icon: 'settings-3-line' } as Record<string, any>,
] as Record<string, any>[]

const showBase = ref(false)

const showFooter = ref(false)

const showLeft = ref(false)

function onPick(index: number) : void {
  console.log('onPick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| placement | `'left' \| 'right'` | `'right'` | Side the drawer slides in from |
| title | `string` | `''` | Title |
| items | `UTSJSONObject[]` | `[]` | Each item: title / icon / disabled |
| showOverlay | `boolean` | `true` | Whether to show the overlay |
| closeOnOverlayClick | `boolean` | `true` | Whether clicking the overlay closes |
| closeOnSelect | `boolean` | `true` | Whether selecting a menu item auto-closes |
| zIndex | `number` | `1000` | z-index |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the drawer opens or closes; used by `v-model:visible` |
| item-click | `index: number` | Fires when a menu item is tapped; `index` is that item's index. Disabled items do not fire it |
| overlay-click | — | Fires when the overlay is tapped |
| close | — | Fires when the drawer closes |
| open | — | Fires when the drawer opens |

## Slots

| Slot | Description |
| --- | --- |
| default | Footer area below the menu list |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the drawer; requires `v-model:visible` |
| `close()` | Closes the drawer; requires `v-model:visible` |
