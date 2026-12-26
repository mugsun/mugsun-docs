---
title: Drag Item
demo: pages/demo/media/drag
---

# Drag Item

`ms-drag-item` is a sortable child of [`ms-drag`](./drag).

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 列表排序 -->
  <ms-drag :list="list1" @change="onChange1" @start="onStart" @end="onEnd">
    <ms-drag-item v-for="(item, index) in list1" :key="itemLabel(item)" :order="index">
      <view>
        <text>长按条目 {{ itemLabel(item) }} 排序</text>
      </view>
    </ms-drag-item>
  </ms-drag>
  <ms-drag :list="listFixed" @change="onChangeFixed">
    <ms-drag-item
      v-for="(item, index) in listFixed"
      :key="'f-' + itemLabel(item)"
      :order="index"
      :disabled="index == 1"
    >
      <view>
        <text>{{ index == 1 ? '固定在第 2 位' : '长按条目 ' + itemLabel(item) }}</text>
      </view>
    </ms-drag-item>
  </ms-drag>
  <!-- 宫格排序 -->
  <ms-drag :col="3" :list="list3" @change="onChange3">
    <ms-drag-item v-for="(item, index) in list3" :key="'g3-' + itemLabel(item)" :order="index">
      <view>
        <text>{{ itemLabel(item) }}</text>
      </view>
    </ms-drag-item>
  </ms-drag>
  <ms-drag :list="listDisabled" disabled>
    <ms-drag-item v-for="(item, index) in listDisabled" :key="'d-' + itemLabel(item)" :order="index">
      <view>
        <text>不可拖 · 条目 {{ itemLabel(item) }}</text>
      </view>
    </ms-drag-item>
  </ms-drag>
</template>

<script setup lang="ts">
function makeItems(count: number): Record<string, any>[] {
  const items: Record<string, any>[] = [] as Record<string, any>[]
  for (let n = 1; n <= count; n++) {
    items.push({ id: n } as Record<string, any>)
  }
  return items
}

function itemLabel(item: Record<string, any>): string {
  const id = item['id'] as number | null
  return id == null ? '?' : id.toString()
}

const list1 = ref(makeItems(4))

const list3 = ref(makeItems(6))

const listDisabled = ref(makeItems(2))

const listFixed = ref(makeItems(4))

function onChange1(next: Record<string, any>[]) : void {
  console.log('onChange1')
}

function onStart() : void {
  console.log('onStart')
}

function onEnd() : void {
  console.log('onEnd')
}

function onChangeFixed(next: Record<string, any>[]) : void {
  console.log('onChangeFixed')
}

function onChange3(next: Record<string, any>[]) : void {
  console.log('onChange3')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| order | `number` | `0` | Sort order; keep it equal to the item's index in the list |
| disabled | `boolean` | `false` | Whether the item stays in place and cannot be dragged |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires when the item is tapped; not fired while disabled |

## Slots

| Slot | Description |
| --- | --- |
| default | Item content |
