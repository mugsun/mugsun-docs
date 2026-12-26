---
title: Avatar Group 头像组
demo: pages/demo/display/avatar-group
---

# Avatar Group 头像组

横排重叠展示一组头像，超出上限时在末位自动折叠为计数槽（`+N`）。

## 基础用法

通过 `list` 传入头像数组，每项支持 `src`、`text` 或 `icon`。

```vue
<template>
  <ms-avatar-group :list="list" @click="onTap" />
</template>

<script setup lang="ts">
const list: Record<string, any>[] = [
  { src: '/static/brand/avatar-240.png' },
  { text: '林' },
  { text: '陈' },
  { icon: 'person' },
]

function onTap(payload: Record<string, any>): void {
  uni.showToast({ title: '点击 #' + (payload['index'] as number).toString(), icon: 'none' })
}
</script>
```

## 超出折叠

设置 `max-count` 限制总槽位数（含末位计数槽），超出项自动折叠为 `+N`。

```vue
<template>
  <ms-avatar-group :list="members" :max-count="4" @click="onTap" />
</template>

<script setup lang="ts">
const members: Record<string, any>[] = [
  { src: '/static/brand/avatar-240.png' },
  { text: '林' },
  { text: '陈' },
  { text: '周' },
  { text: '吴' },
  { text: '赵' },
]

function onTap(payload: Record<string, any>): void {
  if (payload['overflow'] as boolean) {
    uni.showToast({ title: '查看全部成员', icon: 'none' })
  }
}
</script>
```

## 尺寸与形状

通过 `size`（`sm` / `md` / `lg`）和 `shape`（`circle` / `round`）统一控制整组外观。

```vue
<template>
  <ms-avatar-group :list="members" :max-count="4" size="sm" />
  <ms-avatar-group :list="members" :max-count="4" size="lg" shape="round" />
</template>

<script setup lang="ts">
const members: Record<string, any>[] = [
  { src: '/static/brand/avatar-240.png' },
  { text: '林' },
  { text: '陈' },
  { text: '周' },
  { text: '吴' },
]
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| list | `Record<string, any>[]` | `[]` | 头像数据数组，每项支持 `src` / `text` / `icon` |
| maxCount | `number` | `-1` | 最大槽位数（含溢出槽），`< 0` 不限制 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 头像尺寸档位 |
| shape | `'circle' \| 'round'` | `'circle'` | 头像外形 |
| mode | `string` | `'aspectFill'` | 图片裁剪模式（透传给 `ms-avatar`） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `(payload: Record<string, any>)` | 点击头像或溢出槽，含 `{ index, item, overflow }` |
| error | `(payload: Record<string, any>)` | 子头像图片加载失败，含 `{ index }` |
