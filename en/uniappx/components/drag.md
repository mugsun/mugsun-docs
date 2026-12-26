---
title: Drag
demo: pages/demo/media/drag
---

# Drag

`ms-drag` is a drag-to-sort container for [`ms-drag-item`](./drag-item) children. Long-press an item and drag it to reorder; it works for lists and grids.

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
| list | `Record<string, any>[]` | `[]` | Data list; the reordered list is returned through `change` |
| col | `number` | `1` | Number of columns: `1` for a list, more for a grid |
| scrollDiff | `number` | `25` | Distance (px) requested through `move` each time the drag reaches the screen edge |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| change | `list: Record<string, any>[]` | Fires on release; `list` is the reordered list |
| start | — | Fires when a drag starts |
| end | — | Fires when a drag ends |
| move | `delta: number` | Fires when the drag reaches the top or bottom edge of the screen; `delta` is the suggested scroll distance in px, negative for upward |

## Slots

| Slot | Description |
| --- | --- |
| default | Place `ms-drag-item` children here |
