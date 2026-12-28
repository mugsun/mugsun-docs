---
title: Icon
demo: pages/demo/basic/icon
---

# Icon

Built-in Remix Icon 4.6.0 subset with uniform linear glyphs by default, `-fill` solid variants, custom icon fonts and image URLs.

## Linear and solid

```vue
<template>
  <!-- Default linear -->
  <ms-icon name="home" size="24" tone="primary" />
  <ms-icon name="search" size="24" tone="primary" />
  <ms-icon name="heart" size="24" tone="primary" />
  <ms-icon name="person" size="24" tone="primary" />

  <!-- Solid variant -->
  <ms-icon name="home-fill" size="24" tone="primary" />
  <ms-icon name="heart-fill" size="24" tone="danger" />
</template>
```

## Size and rotation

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

## Custom icon fonts

Load your custom font in `App.uvue` via `uni.loadFontFace`, then render by `code` or register a glyph map with `registerIconFont`:

```vue
<template>
  <!-- Direct family + hex codepoint -->
  <ms-icon font-family="iconfont" code="e601" size="24" />

  <!-- Registered family:name works across all components -->
  <ms-icon name="iconfont:vip" size="24" />
  <ms-button icon="iconfont:vip">Upgrade</ms-button>
</template>

<script setup lang="ts">
import { registerIconFont } from '@/uni_modules/ms-ui/components/ms-icon/icons'

registerIconFont('iconfont', {
  vip: 'e601',
  coupon: 'e602',
})
</script>
```

## Browse all 388 offline icons

Search by canonical name or common alias, then click any tile to copy the `<ms-icon>` tag or icon name.

<IconCatalog />

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| name | `string` | `''` | Icon name (linear by default, `-fill` for solid; supports `family:name` and image URLs) |
| fontFamily | `string` | `''` | Custom font family name; defaults to built-in `ms-icons` |
| code | `string` | `''` | Custom font hex codepoint (e.g. `'e601'`); takes priority over `name` |
| size | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '20' \| '24' \| '32'` | `'md'` | Size (px) |
| tone | `'inherit' \| 'primary' \| 'secondary' \| 'tertiary' \| 'danger' \| 'success' \| 'warning' \| 'inverse' \| 'on-primary' \| 'on-danger' \| 'on-success' \| 'on-warning' \| 'on-surface'` | `'inherit'` | Theme-aware color |
| spin | `boolean` | `false` | Continuous rotation |
| spinDuration | `number` | `1500` | Duration per rotation (ms) |
| rotate | `number` | `0` | Static rotation angle; ignored when `spin` is true |
| pressable | `boolean` | `true` | Press feedback; set `false` inside buttons |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap |
