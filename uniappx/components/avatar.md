---
title: Avatar 头像
demo: pages/demo/display/avatar
---

# Avatar 头像

`ms-avatar` 用于显示单个头像，内容可以是图片、文字或图标。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 内容类型 -->
  <ms-avatar :src="demoSrc" />
  <ms-avatar text="Mug" />
  <ms-avatar />
  <!-- 形状与尺寸 -->
  <ms-avatar :src="demoSrc" shape="circle" />
  <ms-avatar :src="demoSrc" shape="round" />
  <ms-avatar :src="demoSrc" shape="square" />
  <!-- 点击与坏图回退 -->
  <ms-avatar text="点" @click="onAvatarClick" />
  <ms-avatar src="/static/not-exist.png" text="退" @error="onAvatarError" />
  <ms-avatar src="/static/not-exist.png" @error="onAvatarError" />
</template>

<script setup lang="ts">
const demoSrc = '/static/logo.png'

function onAvatarClick() : void {
  console.log('onAvatarClick')
}

function onAvatarError() : void {
  console.log('onAvatarError')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| src | `string` | `''` | 头像图片地址 |
| text | `string` | `''` | 无图时展示的文字 |
| icon | `string` | `''` | 无图无文时的图标名 |
| shape | `'circle' \| 'round' \| 'square'` | `'circle'` | 外形：`circle` 圆形、`round` 圆角、`square` 直角 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸档位 |
| mode | `string` | `'aspectFill'` | 图片 mode（如 aspectFill） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击头像时触发 |
| error | — | 图片加载失败时触发，此时改为显示文字或图标 |
