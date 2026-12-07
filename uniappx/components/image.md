---
title: Image 图片
demo: pages/demo/basic/image
---

# Image 图片

`ms-image` 封装原生 `<image>`，自带加载与失败占位、比例算高与点击大图预览。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 开箱即用与点击预览 -->
  <ms-image :src="coverImg" />
  <ms-image :src="coverImg" shape="round" preview />
  <ms-image :src="avatarImg" shape="circle" preview />

  <!-- 通栏 16:9 与固定宽按比例算高 -->
  <ms-image :src="coverImg" block ratio="16:9" shape="round" preview />
  <ms-image :src="cropImg" width="120px" ratio="4:3" shape="round" />

  <!-- 多图预览画廊 -->
  <ms-image
    v-for="(item, idx) in gallery"
    :key="idx"
    :src="item"
    :preview-urls="gallery"
    width="88px"
    height="88px"
    shape="round"
    preview
  />
</template>

<script setup lang="ts">
const coverImg = '/static/demo-cover.png'
const cropImg = '/static/demo-crop.png'
const avatarImg = '/static/brand/avatar-240.png'
const gallery = [coverImg, cropImg, avatarImg]
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| src | `string` | `''` | 图片地址 |
| mode | `string` | `'aspectFill'` | 缩放和裁剪模式，同原生 `image` 的 `mode` |
| shape | `'square' \| 'round' \| 'circle'` | `'square'` | 外形 |
| width | `string` | `'72px'` | 宽度，带单位的字符串 |
| height | `string` | `'72px'` | 高度，带单位的字符串；传了 `ratio` 时自动换算 |
| block | `boolean` | `false` | 通栏宽度（等价 `width="100%"`，常配 `ratio` 使用） |
| ratio | `string` | `''` | 宽高比（如 `'16:9'` / `'4:3'` / `'1:1'`），自动换算高度 |
| preview | `boolean` | `false` | 点击后自动调用 `uni.previewImage` 预览大图 |
| previewUrls | `string[]` | `[]` | 多图预览列表；空数组时预览当前 `src` |
| lazy | `boolean` | `false` | 是否懒加载 |
| showMenuByLongpress | `boolean` | `false` | 长按识别小程序码菜单，仅微信小程序有效 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| load | `e: UniImageLoadEvent` | 图片加载成功时触发 |
| error | `e: UniImageErrorEvent` | 图片加载失败时触发 |
| click | — | 点击图片时触发 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| loading | 自定义加载中的占位内容 |
| error | 自定义加载失败的占位内容 |
