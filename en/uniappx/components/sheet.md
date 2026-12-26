---
title: Sheet
demo: pages/demo/basic/sheet
---

# Sheet

Semantic surface container standardizing background elevation, corner radius, spacing tokens, link navigation, and built-in card loading overlays.

Reach for `ms-sheet` for dashboard tiles, grouped form shells, and clickable cards; when you need structured headers and footers, use [Card](./card).

## Basic usage

The live phone preview renders default, subtle bordered, and muted surfaces:

<!-- demo-snippets:start -->
```vue
<template>
  <ms-sheet>
    <ms-text>默认卡片容器</ms-text>
  </ms-sheet>
  <ms-sheet variant="subtle" bordered radius="md" padding="sm">
    <ms-text>浅底描边紧凑容器</ms-text>
  </ms-sheet>
  <ms-sheet variant="muted" radius="lg">
    <ms-text>浅灰底面容器</ms-text>
  </ms-sheet>
</template>
```
<!-- demo-snippets:end -->

## Clickable navigation and card loading state

Pass `url` to enable press feedback and route navigation automatically, or toggle `loading` to cover a card with a non-interactive loading mask while refreshing:

```vue
<template>
  <ms-sheet
    margin="page"
    shadow
    url="/pages/order/detail?id=42"
    link-type="navigateTo"
    @click="onTrackClick"
  >
    <ms-text weight="semibold">Order #42 · Pending</ms-text>
    <ms-text tone="secondary">Tap to inspect shipment details</ms-text>
  </ms-sheet>

  <ms-sheet
    margin="page"
    bordered
    :loading="refreshing"
    loading-text="Syncing..."
    pressable
    @click="onRefresh"
  >
    <ms-text>Tap to refresh this card</ms-text>
  </ms-sheet>
</template>

<script setup lang="ts">
const refreshing = ref(false)

function onTrackClick(): void {
  console.log('card tapped')
}

function onRefresh(): void {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
  }, 800)
}
</script>
```

::: details Cross-platform tips and gotchas
- With `link-type="navigateTo"`, if navigation fails because the target is a tabBar route, `ms-sheet` automatically falls back to `uni.switchTab`.
- Tapping a sheet with `url` emits `click` first and then navigates; taps are suppressed only when `loading` or `disabled` is active.
- `overflow: hidden` is applied only when `padding="none"` and `radius` is non-zero so media clips cleanly while shadows and nested popovers stay unclipped elsewhere.
- On low performance tiers, `shadow` degrades to a clean elevated border; on Mini Program targets, the loading spinner switches to a CSS ring instead of native `<loading>`.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| variant | `'default' \| 'subtle' \| 'muted' \| 'primary'` | `'default'` | Surface background variant |
| radius | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'lg'` | Corner radius scale |
| padding | `'none' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Inner padding scale |
| margin | `'none' \| 'page'` | `'none'` | Outer margin (`page` applies horizontal page gutters) |
| bordered | `boolean` | `false` | Renders a 1px border |
| shadow | `boolean` | `false` | Adds card elevation shadow (falls back to subtle border on low perf tier) |
| loading | `boolean` | `false` | Covers the sheet with a loading overlay and blocks taps |
| loadingText | `string` | `'(localized)'` | Loading caption; pass `''` for spinner only (auto-localized) |
| url | `string` | `''` | Target route opened on tap |
| linkType | `'navigateTo' \| 'redirectTo' \| 'switchTab' \| 'reLaunch'` | `'navigateTo'` | Navigation API used for `url` |
| disabled | `boolean` | `false` | Disables taps and applies disabled opacity |
| pressable | `boolean` | `false` | Enables press feedback and button semantics (auto-enabled when `url` is set) |
| haptic | `boolean` | `true` | Light haptic feedback on clickable press |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap unless `loading` or `disabled` is `true` |

## Slots

| Slot | Description |
| --- | --- |
| default | Sheet body content |
