---
title: Image Group 图集
demo: pages/demo/display/image-group
---

# Image Group 图集

`ms-image-group` 是评论或详情页使用的图片网格，支持多图排版、可选标签、超出数量时显示遮罩，以及点击预览。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | 图片列表，每项含 `url`，可选 `label`（标签）和 `temp`（优先显示的缩略图） |
| columns | `number` | `3` | 每行列数 |
| mode | `string` | `'aspectFill'` | 图片缩放和裁剪模式 |
| labelMode | `string` | `'inset'` | 标签位置：`inset` 在图片内，`outer` 在图片外 |
| maxCount | `number` | `-1` | 最多显示的图片数，`-1` 不限；超量角标显示 `+N`，预览含全量图集 |
| preview | `boolean` | `true` | 点击图片是否打开预览 |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `payload: Record<string, any>` | 点击图片时触发，`payload` 含 `index` 和 `item`（该项的原始数据）；禁用时不触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 自定义超出数量时遮罩上的内容 |
