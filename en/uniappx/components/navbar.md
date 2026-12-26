---
title: Navbar
demo: pages/demo/nav/navbar
---

# Navbar

Custom top navigation bar with automatic status-bar insets and WeChat Mini Program capsule alignment, smart `auto-back` routing, async leave guards, and scroll-driven opacity fade.

Use `ms-navbar` on custom-navigation pages; for bottom primary tabs, use [Tabbar](./tabbar).

## Auto back, leave guard, and slots

Enable `auto-back` to switch automatically between Back and Home icons based on page stack depth, and pass `before-back` to protect unsaved forms:

```vue
<template>
  <ms-navbar
    title="Edit Profile"
    auto-back
    home-url="/pages/index/index"
    :before-back="confirmLeave"
    @ready="onNavbarReady"
  >
    <template #right>
      <ms-icon name="more-line" size="md" tone="secondary" @click="onMore" />
    </template>
  </ms-navbar>
</template>

<script setup lang="ts">
const dirty = ref(true)

async function confirmLeave(): Promise<boolean> {
  if (!dirty.value) return true
  uni.showToast({ title: 'Save changes first', icon: 'none' })
  return false
}

function onNavbarReady(height: number): void {
  console.log('navbar height:', height)
}

function onMore(): void {
  uni.showToast({ title: 'More actions', icon: 'none' })
}
</script>
```

## Scroll-driven fade and frosted blur

Bind `scroll-top` to fade the navbar background smoothly from `0` to `fade-threshold`, and combine with `blur` for a frosted glass header:

```vue
<template>
  <ms-navbar
    title="Profile"
    left-arrow
    theme="brand"
    blur
    :scroll-top="scrollTop"
    :fade-threshold="80"
    :placeholder="false"
    @go-back="uni.navigateBack()"
  />
  <scroll-view direction="vertical" @scroll="onScroll">
    <!-- Hero banner and page body -->
  </scroll-view>
</template>

<script setup lang="ts">
const scrollTop = ref(0)

function onScroll(event: UniScrollEvent): void {
  scrollTop.value = event.detail.scrollTop
}
</script>
```

## Themes, alignment, and title truncation

Supports `theme="brand"`, `title-align="left"`, `left-text`, borderless light headers, and deterministic `title-max-length` truncation:

```vue
<template>
  <ms-navbar title="Brand Navbar" left-arrow theme="brand" :fixed="false" />
  <ms-navbar title="Long Navigation Title Truncation" :title-max-length="12" left-arrow :fixed="false" />
  <ms-navbar title="Left Aligned" title-align="left" left-arrow left-text="Back" :border="false" :fixed="false" />
</template>
```

::: details Cross-platform tips and gotchas
- On WeChat Mini Program, `ms-navbar` reads the top-right capsule bounds to vertically center content and mirrors left spacing so centered titles stay truly centered.
- `placeholder` defaults to `true`; read exact total height (including status bar or capsule inset) via `@ready` or `ref.getHeight()`.
- `blur` enables `backdrop-filter` on Web, WeChat Mini Program, and HarmonyOS, gracefully degrading to a translucent surface on low performance tiers.
- On HarmonyOS, fixed navbars run a first-frame layout tick to prevent initial `position: fixed` offset drift.
- `title-max-length` truncates in script rather than relying solely on CSS ellipsis so long titles clip consistently across engines.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` | `''` | Navbar title text |
| titleAlign | `'center' \| 'left'` | `'center'` | Title horizontal alignment |
| titleMaxLength | `number` | `0` | Max character count before ellipsis (`0` disables truncation) |
| leftArrow | `boolean` | `false` | Displays left back arrow |
| autoBack | `boolean` | `false` | Auto-switches back vs home icon by stack depth and handles navigation |
| beforeBack | `(() => boolean \| Promise<boolean>) \| null` | `null` | Sync or async leave guard; return `false` to block navigation |
| homeUrl | `string` | `''` | Home fallback route (falls back to global `homeUrl` config when empty) |
| leftText | `string` | `''` | Optional label next to the back arrow |
| homeIcon | `boolean` | `false` | Displays a home button beside the back arrow |
| theme | `'light' \| 'brand'` | `'light'` | Surface color theme |
| border | `boolean` | `true` | Shows bottom divider on `light` theme (alias `bordered` also supported) |
| transparent | `boolean` | `false` | Hides surface and divider with fade transition (active when `scrollTop < 0`) |
| scrollTop | `number` | `-1` | Live scroll offset (px); when `>= 0`, fades surface from `0` to `fadeThreshold` |
| fadeThreshold | `number` | `80` | Scroll distance (px) at which background reaches full opacity |
| blur | `boolean` | `false` | Enables translucent frosted-glass surface |
| fixed | `boolean` | `true` | Fixes the navbar to the top edge |
| placeholder | `boolean` | `true` | Reserves equal flow height when `fixed` is `true` |
| safeAreaInsetTop | `boolean` | `true` | Reserves status-bar or WeChat capsule inset |
| zIndex | `number` | `500` | CSS `z-index` when fixed |
| haptic | `boolean` | `true` | Light haptic feedback on back and home taps |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| go-back | — | Fires when back button is tapped and passes `beforeBack` |
| go-home | — | Fires when home button is tapped |
| ready | `(height: number)` | Fires after mount with total rendered navbar height (px) |

## Slots

| Slot | Description |
| --- | --- |
| left | Extra content after back and home buttons |
| title | Custom title content |
| right | Right-side action controls |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getHeight(): number` | Returns total navbar height including safe-area inset and bottom border (px) |
