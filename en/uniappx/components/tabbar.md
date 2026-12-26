---
title: Tabbar
demo: pages/demo/nav/tabbar
---

# Tabbar

Bottom primary navigation bar with named tabs, active icon swapping, badges, a raised center action button, route guards, and automatic safe-area placeholder spacing.

Use `ms-tabbar` for top-level app sections; for in-page secondary switching, use [Tabs](./tabs).

## Basic usage and badges

Bind `v-model` to an index or item `name`, and configure per-item `activeIcon`, `count`, `dot`, `badge`, and `disabled`:

```vue
<template>
  <ms-tabbar v-model="active" :items="items" @double-click="onDoubleTap" />
</template>

<script setup lang="ts">
const active = ref('home')

const items: Record<string, any>[] = [
  { label: 'Home', name: 'home', icon: 'home-3-line', activeIcon: 'home-3-fill' },
  { label: 'Inbox', name: 'inbox', icon: 'megaphone-line', count: 16 },
  { label: 'Explore', name: 'explore', icon: 'search-line', dot: true },
  { label: 'Profile', name: 'me', icon: 'user-3-line', activeIcon: 'user-3-fill', badge: 'New' },
]

function onDoubleTap(name: string | number): void {
  if (name == 'home') uni.pageScrollTo({ scrollTop: 0, duration: 200 })
}
</script>
```

## Center action button, glass blur, and route guard

Enable `mid-button` for a floating center CTA, attach `before-change` to guard protected tabs, and set `route` with `pagePath` for automatic navigation:

```vue
<template>
  <ms-tabbar
    v-model="active"
    :items="routeItems"
    mid-button
    mid-icon="add-line"
    mid-label="Post"
    blur
    route
    :before-change="guardTab"
    @mid-click="onPublish"
  />
</template>

<script setup lang="ts">
const active = ref('home')
const loggedIn = ref(true)

const routeItems: Record<string, any>[] = [
  { label: 'Home', name: 'home', icon: 'home-3-line', pagePath: '/pages/index/index' },
  { label: 'Tasks', name: 'task', icon: 'file-list-line', pagePath: '/pages/task/index' },
  { label: 'Inbox', name: 'msg', icon: 'megaphone-line', pagePath: '/pages/msg/index' },
  { label: 'Me', name: 'me', icon: 'user-3-line', pagePath: '/pages/me/index' },
]

async function guardTab(next: number | string): Promise<boolean> {
  if (next == 'me' && !loggedIn.value) {
    uni.navigateTo({ url: '/pages/login/index' })
    return false
  }
  return true
}

function onPublish(): void {
  uni.navigateTo({ url: '/pages/post/create' })
}
</script>
```

## Floating capsule, tag theme, and dividers

Switch to a floating pill with `shape="round"`, neutral bold selection with `theme="tag"`, or item dividers with `split`:

```vue
<template>
  <ms-tabbar v-model="a" :items="simpleItems" theme="tag" :fixed="false" />
  <ms-tabbar v-model="b" :items="simpleItems" split :fixed="false" />
  <ms-tabbar v-model="c" :items="iconOnly" shape="round" :fixed="false" />
</template>

<script setup lang="ts">
const a = ref(1)
const b = ref(0)
const c = ref(0)

const simpleItems: Record<string, any>[] = [
  { label: 'Home', icon: 'home-3-line' },
  { label: 'Explore', icon: 'search-line' },
  { label: 'Profile', icon: 'user-3-fill' },
]

const iconOnly: Record<string, any>[] = [
  { icon: 'home-3-line' },
  { icon: 'search-line' },
  { icon: 'megaphone-line' },
  { icon: 'user-3-fill' },
]
</script>
```

::: details Cross-platform tips and gotchas
- `placeholder` defaults to `true`, dynamically computing total height with bottom safe-area insets and reporting changes via `@height-change` and `getHeight()`.
- Frosted `blur` applies `backdrop-filter` on Web and WeChat Mini Program and gracefully falls back when the runtime performance tier disables glass effects.
- Tapping the same tab twice within `320ms` emits `double-click`, useful for scroll-to-top or feed refresh shortcuts.
- When `route` is enabled and an item defines `pagePath`, `ms-tabbar` tries `uni.switchTab` first and falls back to `uni.navigateTo`.
- On Web, Left/Right arrows plus `Home` and `End` move focus across enabled tabs automatically.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue / value | `number \| string \| null` | `null` | Active index or item `name`; uncontrolled when omitted |
| items | `Record<string, any>[]` | `[]` | Items `{ label, name?, icon?, activeIcon?, count?, badge?, dot?, disabled?, pagePath? }` |
| theme | `'normal' \| 'tag'` | `'normal'` | Active highlight: `normal` brand tint or `tag` bold neutral |
| shape | `'normal' \| 'round'` | `'normal'` | Full-width bar or floating capsule |
| bordered | `boolean` | `true` | Shows top border when `shape="normal"` |
| split | `boolean` | `false` | Renders vertical dividers between items |
| fixed | `boolean` | `true` | Fixes the bar to the bottom edge |
| placeholder | `boolean` | `true` | Reserves matching height in document flow when `fixed` is `true` |
| safeAreaInsetBottom | `boolean` | `true` | Reserves bottom safe-area padding |
| zIndex | `number` | `400` | CSS `z-index` when fixed |
| route | `boolean` | `false` | Automatically navigates using each item's `pagePath` |
| beforeChange | `((next: number \| string, item: TabbarItem) => boolean \| Promise<boolean>) \| null` | `null` | Sync or async guard before switching; return `false` to cancel |
| blur | `boolean` | `false` | Enables frosted translucent background |
| midButton | `boolean` | `false` | Inserts a raised primary button in the center |
| midIcon | `string` | `'add-line'` | Icon name inside the raised center button |
| midLabel | `string` | `''` | Optional short label under the center button |
| haptic | `boolean` | `true` | Haptic feedback on tab switch and center button press |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue / update:value | `(val: number \| string)` | Syncs active index or `name` |
| change | `(val: number \| string)` | Fires after tab change commits |
| click | `(val: number \| string)` | Fires on tapping any enabled tab |
| double-click | `(val: number \| string)` | Fires on double-tapping the same tab within `320ms` |
| mid-click | — | Fires when the raised center button is tapped |
| height-change | `(height: number)` | Fires on mount and whenever total bar height (including safe area) changes |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| item | `{ item, index, active }` | Custom renderer for each tab item |
| mid-button | — | Custom content for the raised center slot |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `getHeight(): number` | Returns current total bar height including bottom safe area (px) |
