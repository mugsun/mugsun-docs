---
title: Action Sheet 动作面板
demo: pages/demo/feedback/action-sheet
---

# Action Sheet 动作面板

从底部弹出的一组操作菜单，选中后返回下标并自动关闭。

## 基础用法

通过 `items` 传入选项数组，监听 `select` 事件获取所选下标。

```vue
<template>
  <ms-button @click="visible = true">打开菜单</ms-button>
  <ms-action-sheet
    v-model:visible="visible"
    :items="items"
    @select="onSelect"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const items: Record<string, any>[] = [
  { label: '拍照' },
  { label: '从相册选择' },
  { label: '保存图片' },
]

function onSelect(index: number): void {
  uni.showToast({ title: items[index]['label'] as string, icon: 'none' })
}
</script>
```

## 图标与宫格菜单

每项支持 `icon` 图标；设置 `theme="grid"` 切换为宫格分享面板。

```vue
<template>
  <ms-action-sheet
    v-model:visible="visible"
    theme="grid"
    description="分享到"
    :items="items"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const items: Record<string, any>[] = [
  { label: '分享', icon: 'share' },
  { label: '复制', icon: 'copy' },
  { label: '收藏', icon: 'star' },
  { label: '下载', icon: 'download' },
]
</script>
```

## 选项状态与说明

选项支持 `tone`（`primary` / `danger`）、`disabled` 和 `description` 副标题。

```vue
<template>
  <ms-action-sheet
    v-model:visible="visible"
    align="left"
    description="选择操作"
    :items="items"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const items: Record<string, any>[] = [
  { label: '置顶内容', tone: 'primary' },
  { label: '删除', tone: 'danger', description: '删除后不可恢复' },
  { label: '暂不可用', disabled: true },
]
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | 是否显示（支持 `v-model:visible`） |
| items | `Record<string, any>[]` | `[]` | 选项数组，支持 `label` / `description` / `icon` / `tone` / `disabled` |
| theme | `'list' \| 'grid'` | `'list'` | 列表或宫格排布 |
| align | `'center' \| 'left'` | `'center'` | 列表项对齐方式 |
| description | `string` | `''` | 顶部说明文字 |
| showCancel | `boolean` | `true` | 是否显示底部取消按钮 |
| cancelText | `string` | `'取消'` | 取消按钮文字 |
| closeOnOverlayClick | `boolean` | `true` | 点击遮罩是否关闭 |
| zIndex | `number` | `1000` | 层级 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | 显示状态变化 |
| select | `(index: number)` | 选中非禁用项时触发，参数为下标 |
| cancel | — | 点击取消按钮时触发 |
| close | — | 关闭时触发 |
