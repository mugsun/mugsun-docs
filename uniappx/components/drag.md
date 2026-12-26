---
title: Drag 拖拽
demo: pages/demo/media/drag
---

# Drag 拖拽

`ms-drag` 是拖拽排序容器，里面放 [`ms-drag-item`](./drag-item)。长按某一项后拖动即可调整顺序，支持列表和宫格。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | 数据列表，顺序调整后通过 `change` 返回新的列表 |
| col | `number` | `1` | 列数，`1` 为列表，大于 1 为宫格 |
| scrollDiff | `number` | `25` | 拖到屏幕边缘时，每次通过 `move` 事件请求滚动的距离（px） |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `list: Record<string, any>[]` | 松手后触发，`list` 是调整顺序后的列表 |
| start | — | 开始拖动时触发 |
| end | — | 拖动结束时触发 |
| move | `delta: number` | 拖到屏幕上下边缘时触发，`delta` 是建议页面滚动的距离（px），向上为负 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 放置 `ms-drag-item` |
