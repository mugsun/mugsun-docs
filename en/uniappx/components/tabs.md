---
title: Tabs
demo: pages/demo/nav/tabs
---

# Tabs

In-page navigation tabs supporting numeric indexes or semantic string `name` values, `line`/`tag`/`card` styles, async `beforeChange` guards, and swipeable content panels.

For compact 2–4 option toggles (such as sort modes), use [Segmented](./segmented); reach for `ms-tabs` when you need scrollable channels, badges, or swipeable panes.

## Basic and scrollable tabs

Bind via `v-model` or `v-model:value` with either plain strings or item objects. Set `:space-evenly="false"` when displaying more than four channels so active tabs auto-center smoothly:

```vue
<template>
  <ms-tabs v-model="active" :items="['For You', 'Latest', 'Popular']" />
  <ms-tabs
    v-model="channel"
    :items="channels"
    :space-evenly="false"
    @change="onChannelChange"
  />
</template>

<script setup lang="ts">
const active = ref(0)
const channel = ref('design')

const channels: Record<string, any>[] = [
  { label: 'For You', name: 'feed' },
  { label: 'Design', name: 'design' },
  { label: 'Frontend', name: 'fe' },
  { label: 'Mobile', name: 'mobile' },
  { label: 'Architecture', name: 'arch' },
  { label: 'Performance', name: 'perf' },
]

function onChannelChange(name: string | number): void {
  console.log('active channel:', name)
}
</script>
```

## Icons, badges, async guards, and swipeable panels

Each item supports `activeIcon`, `dot`, `count`, and `badge`. Combine `before-change`, `show-content`, and `swipeable` for guarded swipeable panes.

```vue
<template>
  <ms-tabs
    v-model="tab"
    :items="richItems"
    show-content
    swipeable
    :before-change="guardLeave"
  />
</template>

<script setup lang="ts">
const tab = ref('home')
const hasUnsavedDraft = ref(false)

const richItems: Record<string, any>[] = [
  { label: 'Home', name: 'home', icon: 'home-3-line', activeIcon: 'home-3-fill', content: 'Home content' },
  { label: 'Inbox', name: 'msg', dot: true, content: 'Unread messages' },
  { label: 'Tasks', name: 'todo', count: 8, content: 'Pending approvals' },
]

async function guardLeave(_next: number | string): Promise<boolean> {
  if (!hasUnsavedDraft.value) return true
  uni.showToast({ title: 'Save draft first', icon: 'none' })
  return false
}
</script>
```

## Themes and custom tab slots

Switch between `tag` and `card` variants, enable `line-full` full-width indicators, or customize individual tabs through the scoped `#tab` slot.

```vue
<template>
  <ms-tabs v-model="styleIdx" :items="['All', 'Active', 'Done']" theme="tag" />
  <ms-tabs v-model="cardIdx" :items="['Overview', 'Details', 'Logs']" theme="card" size="lg" />
</template>

<script setup lang="ts">
const styleIdx = ref(0)
const cardIdx = ref(0)
</script>
```

::: details Cross-platform tips and gotchas
- If `ms-tabs` mounts inside a hidden popup or `v-show="false"` container, invoke `tabsRef.value?.resize()` after becoming visible so the indicator bar remeasures accurately.
- When syncing with an external `<swiper>`, call `tabsRef.value?.setProgress(floatIndex)` during swipe transitions to move the indicator bar continuously.
- On Web, `ArrowLeft`, `ArrowRight`, `Home`, and `End` keys navigate across enabled tabs automatically.
- Pass `:bordered="false"` when placing `ms-tabs` at the edge of a rounded card to hide the hairline divider.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue / value | `number \| string \| null` | `null` | Active index or item `name`; uncontrolled when omitted |
| items | `(string \| Record<string, any>)[]` | `[]` | Strings or `{ label, name?, icon?, activeIcon?, count?, badge?, dot?, disabled?, content? }` |
| theme | `'line' \| 'tag' \| 'card'` | `'line'` | Visual theme |
| size | `'md' \| 'lg'` | `'md'` | Tab height (inherits from `ms-config-provider` when omitted) |
| spaceEvenly | `boolean` | `true` | `true` distributes evenly; `false` scrolls horizontally and centers active tab |
| bordered | `boolean` | `true` | Renders bottom hairline in `line` theme |
| showLine | `boolean` | `true` | Renders active indicator bar in `line` theme |
| lineFull | `boolean` | `false` | Matches indicator width to the full tab width |
| showContent | `boolean` | `false` | Renders the content panel below the bar |
| swipeable | `boolean` | `false` | Enables horizontal swipe gestures on the content panel |
| beforeChange | `((next: number \| string, item: Record<string, any>) => boolean \| Promise<boolean>) \| null` | `null` | Async/sync guard; returning `false` cancels switch and snaps indicator back |
| haptic | `boolean` | `true` | Light haptic feedback on tab change |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue / update:value | `(val: number \| string)` | Syncs active index or `name` |
| change | `(val: number \| string)` | Fires after tab change commits |
| click | `(val: number \| string)` | Fires when tapping any enabled tab |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | — | Custom panel content when `showContent` is `true` |
| tab | `{ item, index, active }` | Custom template for each tab item |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `resize()` | Remeasures tab layout and realigns the active indicator |
| `setProgress(floatIndex: number)` | Drives live indicator position from an external swiper progress float |
