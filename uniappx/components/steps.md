---
title: Steps 步骤
demo: pages/demo/nav/steps
---

# Steps 步骤

`ms-steps` 是步骤条，步骤由 `items` 生成，可以横向或纵向排列。

各步骤的状态默认按 `current` 推算：之前的已完成，之后的未开始。步骤自己的 `status` 优先。

点击步骤可以切换，当前步骤用 `v-model:current` 绑定；不需要点击时设置 `readonly`。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 水平步骤与风格 -->
  <ms-steps v-model:current="baseCurrent" :items="baseItems" @change="onBaseChange" />
  <ms-steps v-model:current="iconCurrent" :items="iconItems" @change="onIconChange" />
  <ms-steps v-model:current="dotCurrent" :items="baseItems" theme="dot" @change="onDotChange" />
  <!-- 状态与只读 -->
  <ms-steps :items="errorItems" :current="1" current-status="error" @change="onErrorChange" />
  <ms-steps :items="baseItems" :current="3" readonly />
  <!-- 垂直步骤 -->
  <ms-steps
    v-model:current="verticalCurrent"
    :items="verticalItems"
    layout="vertical"
    @change="onVerticalChange"
  />
  <ms-steps :items="verticalItems" :current="1" layout="vertical" theme="dot" readonly />
</template>

<script setup lang="ts">
const baseCurrent = ref(1)

const baseItems = [
  { title: '已完成', content: '辅助信息' } as Record<string, any>,
  { title: '当前步骤', content: '辅助信息' } as Record<string, any>,
  { title: '未完成', content: '辅助信息' } as Record<string, any>,
] as Record<string, any>[]

const dotCurrent = ref(1)

const errorItems = [
  { title: '已完成', content: '基础信息' } as Record<string, any>,
  { title: '校验失败', content: '请重新提交' } as Record<string, any>,
  { title: '未开始', content: '结果通知' } as Record<string, any>,
] as Record<string, any>[]

const iconCurrent = ref(1)

const iconItems = [
  { title: '下单', content: '已完成', icon: 'check-line' } as Record<string, any>,
  { title: '发货', content: '配送中', icon: 'inbox-line' } as Record<string, any>,
  { title: '收货', content: '待签收', icon: 'home-3-line' } as Record<string, any>,
] as Record<string, any>[]

const verticalCurrent = ref(1)

const verticalItems = [
  { title: '已提交申请', content: '2026-03-10 09:30' } as Record<string, any>,
  { title: '审核处理中', content: '预计 1 个工作日内完成' } as Record<string, any>,
  { title: '审批完成', content: '结果将通过消息通知' } as Record<string, any>,
] as Record<string, any>[]

function onBaseChange(current: number, previous: number) : void {
  console.log('onBaseChange')
}

function onIconChange(current: number, previous: number) : void {
  console.log('onIconChange')
}

function onDotChange(current: number, previous: number) : void {
  console.log('onDotChange')
}

function onErrorChange(current: number, previous: number) : void {
  console.log('onErrorChange')
}

function onVerticalChange(current: number, previous: number) : void {
  console.log('onVerticalChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `UTSJSONObject[]` | `[]` | 步骤列表，每项含 `title`，可选 `content` / `icon` / `status` |
| current | `number` | `0` | 当前步骤的下标，等于步骤总数时表示全部完成，可用 `v-model:current` |
| currentStatus | `string` | `'process'` | 当前步骤的状态：process / error / finish / default |
| layout | `string` | `'horizontal'` | 排列方向：horizontal 横向 / vertical 纵向 |
| theme | `string` | `'default'` | 样式：default 带序号的圆圈 / dot 小圆点 |
| readonly | `boolean` | `false` | 是否只读，只读时点击不触发任何事件 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `current: number, previous: number` | 切换步骤时触发，参数是新步骤和原步骤的下标 |
| click | `index: number` | 点击任意步骤时触发，包括当前步骤 |
| update:current | `index: number` | 切换步骤时触发，用于 `v-model:current` |
