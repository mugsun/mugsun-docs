---
title: Navbar
demo: pages/demo/nav/navbar
---

# Navbar

Custom top navigation bar with automatic status-bar inset and WeChat mini-program capsule alignment, slots, and transparent fade-in.

Back and home buttons emit events only; handle navigation inside `@go-back` and `@go-home`.

## Basic & Actions

Combine `left-arrow`, `home-icon`, and `#right` for common headers; pair `fixed` with `placeholder` to avoid overlapping page content.

```vue
<template>
  <ms-navbar
    title="Details"
    left-arrow
    home-icon
    placeholder
    @go-back="uni.navigateBack()"
    @go-home="uni.reLaunch({ url: '/pages/index/index' })"
  >
    <template #right>
      <ms-icon name="more-line" size="md" tone="secondary" @click="onMore" />
    </template>
  </ms-navbar>
</template>

<script setup lang="ts">
function onMore(): void {
  uni.showToast({ title: 'More actions', icon: 'none' })
}
</script>
```

## Alignment, Truncation & Theme

Supports `title-align="left"`, `left-text`, `title-max-length` truncation, and `theme="brand"`.

```vue
<template>
  <ms-navbar title="Brand Navbar" left-arrow theme="brand" :fixed="false" />
  <ms-navbar title="Long Navigation Title Truncation" :title-max-length="12" left-arrow :fixed="false" />
  <ms-navbar title="Left Aligned" title-align="left" left-arrow left-text="Back" :fixed="false" />
</template>
```

## Transparent Fade-In on Scroll

Set `transparent` to hide the background layer and bottom border; toggling it to `false` fades the bar surface in smoothly.

```vue
<template>
  <ms-navbar title="Profile" left-arrow theme="brand" :transparent="!scrolled" :fixed="false" />
  <scroll-view direction="vertical" @scroll="onScroll">
    <!-- Page content -->
  </scroll-view>
</template>

<script setup lang="ts">
const scrolled = ref(false)

function onScroll(event: UniScrollEvent): void {
  const next = event.detail.scrollTop > 16
  if (next != scrolled.value) {
    scrolled.value = next
  }
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Navbar title |
| titleAlign | `'center' \| 'left'` | `'center'` | Title alignment |
| titleMaxLength | `number` | `0` | Max character length before ellipsis (`0` disables truncation) |
| leftArrow | `boolean` | `false` | Show back arrow button |
| leftText | `string` | `''` | Optional text beside the back arrow |
| homeIcon | `boolean` | `false` | Show home button beside back arrow |
| theme | `'light' \| 'brand'` | `'light'` | Surface color theme |
| transparent | `boolean` | `false` | Hide background fill and bottom divider with smooth fade transition |
| fixed | `boolean` | `true` | Fix navbar to the top of viewport |
| placeholder | `boolean` | `false` | Reserve equal height in flow when `fixed` is `true` |
| safeAreaInsetTop | `boolean` | `true` | Reserve status-bar / WeChat capsule top inset |
| zIndex | `number` | `500` | CSS `z-index` when fixed |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| go-back | — | Emitted when back button is tapped |
| go-home | — | Emitted when home button is tapped |

## Slots

| Slot | Description |
| --- | --- |
| left | Extra content on the left side |
| title | Custom title content |
| right | Right-side action area |
