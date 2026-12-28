---
title: Icon 图标
demo: pages/demo/basic/icon
---

# Icon 图标

内置 Remix Icon 4.6.0 精简子集，默认无后缀为统一线性风，加 `-fill` 为实心款，并支持自定义字体与图片。

## 线性与实心

```vue
<template>
  <!-- 默认线性 -->
  <ms-icon name="home" size="24" tone="primary" />
  <ms-icon name="search" size="24" tone="primary" />
  <ms-icon name="heart" size="24" tone="primary" />
  <ms-icon name="person" size="24" tone="primary" />

  <!-- 实心款 -->
  <ms-icon name="home-fill" size="24" tone="primary" />
  <ms-icon name="heart-fill" size="24" tone="danger" />
</template>
```

## 尺寸与旋转

```vue
<template>
  <ms-icon name="settings" size="sm" />
  <ms-icon name="settings" size="md" />
  <ms-icon name="settings" size="lg" />
  <ms-icon name="settings" size="24" />
  <ms-icon name="chevron-up" :rotate="90" />
  <ms-icon name="sync" :spin="true" />
</template>
```

## 自定义图标字体（如阿里 iconfont）

先在 `App.uvue` 中用 `uni.loadFontFace` 加载自定义字体，再通过 `code` 或 `registerIconFont` 使用：

```vue
<template>
  <!-- 直接传字体名 + 码点 -->
  <ms-icon font-family="iconfont" code="e601" size="24" />

  <!-- 注册后可用 family:name，ms-button / ms-cell 等全组件通用 -->
  <ms-icon name="iconfont:vip" size="24" />
  <ms-button icon="iconfont:vip">开通会员</ms-button>
</template>

<script setup lang="ts">
import { registerIconFont } from '@/uni_modules/ms-ui/components/ms-icon/icons'

registerIconFont('iconfont', {
  vip: 'e601',
  coupon: 'e602',
})
</script>
```

## 内置 388 个离线图标速查

支持按标准名或常用别名检索，点击图标卡片即可复制 `<ms-icon>` 标签或图标名。

<IconCatalog />

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| name | `string` | `''` | 图标名（默认线性，加 `-fill` 为实心；支持 `字体名:图标名` 与图片地址） |
| fontFamily | `string` | `''` | 自定义图标字体名，留空使用内置 `ms-icons` |
| code | `string` | `''` | 自定义字体码点（如 `'e601'`），优先于 `name` |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '20' \| '24' \| '32'` | `'md'` | 尺寸（px） |
| tone | `'inherit' \| 'primary' \| 'secondary' \| 'tertiary' \| 'danger' \| 'success' \| 'warning' \| 'inverse' \| 'on-primary' \| 'on-danger' \| 'on-success' \| 'on-warning' \| 'on-surface'` | `'inherit'` | 颜色，跟随主题切换 |
| spin | `boolean` | `false` | 是否持续旋转 |
| spinDuration | `number` | `1500` | 旋转一圈时长（ms） |
| rotate | `number` | `0` | 静态旋转角度；与 `spin` 同时设置时 `spin` 优先 |
| pressable | `boolean` | `true` | 是否带按压效果；放在按钮内时应设为 `false` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | — | 点击图标时触发 |
