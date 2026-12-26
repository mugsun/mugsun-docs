---
title: Image 图片
demo: pages/demo/basic/image
---

# Image 图片

展示图片，支持裁剪模式、比例占位、点击预览与加载兜底。

## 基础用法

```vue
<template>
  <ms-image :src="coverImg" />
  <ms-image :src="coverImg" shape="round" />
  <ms-image :src="avatarImg" shape="circle" />
</template>

<script setup lang="ts">
const coverImg = '/static/demo-cover.png'
const avatarImg = '/static/brand/avatar-240.png'
</script>
```

## 裁剪模式

```vue
<template>
  <ms-image :src="coverImg" mode="aspectFill" width="84px" height="84px" shape="round" />
  <ms-image :src="coverImg" mode="aspectFit" width="84px" height="84px" shape="round" />
  <ms-image :src="coverImg" mode="scaleToFill" width="84px" height="84px" shape="round" />
</template>
```

## 比例占位

```vue
<template>
  <ms-image :src="coverImg" block ratio="16:9" shape="round" />
  <ms-image :src="cropImg" width="120px" ratio="4:3" shape="round" />
  <ms-image :src="avatarImg" width="90px" ratio="1:1" shape="round" />
</template>
```

## 点击预览

```vue
<template>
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
const gallery = [
  '/static/demo-cover.png',
  '/static/demo-crop.png',
  '/static/brand/avatar-240.png',
]
</script>
```

## 加载失败

```vue
<template>
  <ms-image src="" width="84px" height="84px" shape="round" />
  <ms-image src="" width="84px" height="84px" shape="round">
    <template #error>
      <text>加载失败</text>
    </template>
  </ms-image>
</template>
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| src | `string` | `''` | 图片地址 |
| mode | `string` | `'aspectFill'` | 缩放和裁剪模式，同原生 `image` |
| shape | `'square' \| 'round' \| 'circle'` | `'square'` | 外形 |
| width | `string` | `'72px'` | 宽度，带单位的字符串 |
| height | `string` | `'72px'` | 高度；传了 `ratio` 时自动换算 |
| block | `boolean` | `false` | 通栏宽度（等价 `width="100%"`） |
| ratio | `string` | `''` | 宽高比（如 `'16:9'` / `'4:3'` / `'1:1'`） |
| preview | `boolean` | `false` | 点击调用 `uni.previewImage` 预览大图 |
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
