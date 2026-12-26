---
title: Image
demo: pages/demo/basic/image
---

# Image

Displays images with crop modes, aspect-ratio sizing, tap-to-preview and loading/error fallbacks.

## Basic usage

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

## Crop modes

```vue
<template>
  <ms-image :src="coverImg" mode="aspectFill" width="84px" height="84px" shape="round" />
  <ms-image :src="coverImg" mode="aspectFit" width="84px" height="84px" shape="round" />
  <ms-image :src="coverImg" mode="scaleToFill" width="84px" height="84px" shape="round" />
</template>
```

## Aspect ratio

```vue
<template>
  <ms-image :src="coverImg" block ratio="16:9" shape="round" />
  <ms-image :src="cropImg" width="120px" ratio="4:3" shape="round" />
  <ms-image :src="avatarImg" width="90px" ratio="1:1" shape="round" />
</template>
```

## Tap to preview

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

## Error fallback

```vue
<template>
  <ms-image src="" width="84px" height="84px" shape="round" />
  <ms-image src="" width="84px" height="84px" shape="round">
    <template #error>
      <text>Failed</text>
    </template>
  </ms-image>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| src | `string` | `''` | Image URL |
| mode | `string` | `'aspectFill'` | Native `image` crop mode |
| shape | `'square' \| 'round' \| 'circle'` | `'square'` | Shape |
| width | `string` | `'72px'` | Width string with unit |
| height | `string` | `'72px'` | Height string with unit; auto-computed when `ratio` is set |
| block | `boolean` | `false` | Full width (`100%`) |
| ratio | `string` | `''` | Aspect ratio such as `'16:9'` / `'4:3'` / `'1:1'` |
| preview | `boolean` | `false` | Calls `uni.previewImage` on tap |
| previewUrls | `string[]` | `[]` | Image list for gallery preview; falls back to `[src]` |
| lazy | `boolean` | `false` | Lazy load |
| showMenuByLongpress | `boolean` | `false` | Long-press mini program code menu (WeChat only) |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| load | `e: UniImageLoadEvent` | Fires on load |
| error | `e: UniImageErrorEvent` | Fires on failure |
| click | — | Fires on tap |

## Slots

| Slot | Description |
| --- | --- |
| loading | Custom loading placeholder |
| error | Custom error placeholder |
