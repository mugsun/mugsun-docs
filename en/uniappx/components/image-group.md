---
title: Image Group
demo: pages/demo/display/image-group
---

# Image Group

`ms-image-group` is an image grid for comments or detail pages. It supports multi-image layouts, optional tags, an overlay when there are more images than shown, and tap to preview.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认三列与列数切换 -->
  <ms-image-group
    :list="activeList"
    :columns="activeColumns"
    @click="onClick"
  />
  <!-- 标签位置与超量折叠 -->
  <ms-image-group :list="listLabeled" label-mode="inset" />
  <ms-image-group :list="listLabeled" label-mode="outer" />
  <ms-image-group :list="listMany" :max-count="3" />
  <!-- 角标、空态与禁用状态 -->
  <ms-image-group :list="listLabeled" :preview="false" @click="onClick">
    <template #badge="{ index }">
      <ms-tag size="sm" :theme="index == 0 ? 'primary' : 'default'" variant="solid">
        {{ index == 0 ? '主图' : '图 ' + (index + 1).toString() }}
      </ms-tag>
    </template>
  </ms-image-group>
  <ms-image-group :list="listLabeled" disabled />
  <ms-image-group :list="emptyList" empty-text="暂无可展示图片" />
</template>

<script setup lang="ts">
const IMG1 = '/static/demo-cover-coast.jpg'

const IMG2 = '/static/demo-cover-city.jpg'

const IMG3 = '/static/demo-cover-coffee.jpg'

const listFour = [row(IMG1), row(IMG2), row(IMG3), row(IMG2)] as Record<string, any>[]

const listOne = [row(IMG2)] as Record<string, any>[]

const listThree = [row(IMG1), row(IMG2), row(IMG3)] as Record<string, any>[]

const listTwo = [row(IMG2), row(IMG3)] as Record<string, any>[]

function row(url: string, label: string = ''): Record<string, any> {
  const o: Record<string, any> = {}
  o['url'] = url
  if (label.length > 0) {
    o['label'] = label
  }
  return o
}

const activeColumns = ref<number>(3)

const activeList = computed((): Record<string, any>[] => {
  if (activeColumns.value == 1) {
    return listOne
  }
  if (activeColumns.value == 2) {
    return listTwo
  }
  if (activeColumns.value == 4) {
    return listFour
  }
  return listThree
})

const emptyList: Record<string, any>[] = [] as Record<string, any>[]

const listLabeled = [row(IMG1, '封面 A'), row(IMG2, '封面 B'), row(IMG3, '封面 C')] as Record<string, any>[]

const listMany = [row(IMG1), row(IMG2), row(IMG3), row(IMG1), row(IMG2), row(IMG3)] as Record<string, any>[]

function onClick(payload: Record<string, any>) : void {
  console.log('onClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | Images; each item has `url`, plus optional `label` (tag) and `temp` (thumbnail shown in place of `url`) |
| columns | `number` | `3` | Columns per row |
| mode | `string` | `'aspectFill'` | Image scaling and cropping mode |
| labelMode | `string` | `'inset'` | Tag position: `inset` inside the image, `outer` outside it |
| maxCount | `number` | `-1` | Max visible images (`-1` unlimited); overlay shows `+N` and previews the full list |
| preview | `boolean` | `true` | Whether tapping an image opens the preview |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | `payload: Record<string, any>` | Fires when an image is tapped; `payload` has `index` and `item` (the original list entry). Not fired while disabled |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom content for the overlay shown when there are more images |
