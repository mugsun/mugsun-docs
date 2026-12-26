---
title: Grid Item 宫格项
demo: pages/demo/nav/grid
---

# Grid Item 宫格项

`ms-grid-item` 是 [`ms-grid`](./grid) 里的宫格项，由图标、文字和可选的第二行说明组成。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与列数 -->
  <ms-grid>
    <ms-grid-item icon="home-3-line" text="首页" @click="onItemClick('首页')" />
    <ms-grid-item icon="search-line" text="搜索" dot @click="onItemClick('搜索')" />
    <ms-grid-item icon="notification-line" text="消息" :count="5" @click="onItemClick('消息')" />
    <ms-grid-item icon="settings-3-line" text="设置" @click="onItemClick('设置')" />
  </ms-grid>
  <ms-grid :column="3" border>
    <ms-grid-item icon="home-3-line" text="首页" description="常用入口" />
    <ms-grid-item icon="search-line" text="搜索" description="全局查找" />
    <ms-grid-item icon="settings-3-line" text="设置" description="偏好设置" />
  </ms-grid>
  <!-- 卡片风格与禁用 -->
  <ms-grid :column="3" border theme="card">
    <ms-grid-item icon="home-3-line" text="首页" />
    <ms-grid-item icon="image-line" text="相册" />
    <ms-grid-item icon="lock-line" text="已禁用" disabled @click="onItemClick('禁用误触')" />
    <ms-grid-item icon="search-line" text="搜索" />
    <ms-grid-item icon="notification-line" text="消息" />
    <ms-grid-item icon="apps-line" text="更多" />
  </ms-grid>
</template>

<script setup lang="ts">
function onItemClick(name: string) : void {
  console.log('onItemClick')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| icon | `string` | `'apps-line'` | 图标名（icons.uts） |
| text | `string` | `''` | 图标下方的文字 |
| description | `string` | `''` | 副文案（图标下方第二行） |
| disabled | `boolean` | `false` | 是否禁用 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击宫格项时触发，禁用时不触发 |
