---
title: Grid 宫格
demo: pages/demo/nav/grid
---

# Grid 宫格

`ms-grid` 是宫格容器，里面放 [`ms-grid-item`](./grid-item)，每行可以排 3、4 或 5 列。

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
| column | `3 \| 4 \| 5` | `4` | 每行列数 |
| border | `boolean` | `false` | 是否显示边框 |
| theme | `'default' \| 'card'` | `'default'` | 样式：`default` 为通栏，`card` 为卡片 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 放置 `ms-grid-item` |
