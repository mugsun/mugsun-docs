---
title: Popup
demo: pages/demo/feedback/popup
---

# Popup

Five-direction overlay container featuring gesture drag-to-close on bottom sheets, bounded scrollable bodies with sticky footers, async `beforeClose` guards, and managed back-key stacks.

Use `ms-popup` for filter drawers, SKU pickers, and custom panels; reach for [Modal](./modal) for standard confirmations or [Action Sheet](./action-sheet) for bottom option menus.

## Placement and basic usage

Supports both `v-model` and `v-model:visible` with `placement` set to `bottom`, `top`, `left`, `right`, or `center`:

```vue
<template>
  <ms-button @click="openBottom = true">Bottom Sheet</ms-button>
  <ms-button variant="outline" @click="openDrawer = true">Right Drawer</ms-button>

  <ms-popup v-model="openBottom" placement="bottom" title="Filters" close-btn>
    <text>Bottom sheets display a drag handle and support pull-to-close by default.</text>
  </ms-popup>

  <ms-popup v-model:visible="openDrawer" placement="right" title="All Filters" close-btn>
    <text>Side drawers adapt to safe areas and cap widths on wide screens.</text>
  </ms-popup>
</template>

<script setup lang="ts">
const openBottom = ref(false)
const openDrawer = ref(false)
</script>
```

## Scrollable body, sticky footer, and state retention

Set `max-height` to wrap body content in an internal `scroll-view` while keeping `#footer` pinned below; pass `:destroy-on-close="false"` to preserve heavy form state:

```vue
<template>
  <ms-button @click="visible = true">Open Long Form</ms-button>
  <ms-popup
    v-model="visible"
    title="Shipping Address"
    close-btn
    max-height="55vh"
    :destroy-on-close="false"
  >
    <view v-for="n in 12" :key="n">
      <text>Address option #{{ n }}</text>
    </view>
    <template #footer>
      <ms-button block @click="visible = false">Save and Close</ms-button>
    </template>
  </ms-popup>
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Async close guard and gesture control

Guard unsaved drafts via `before-close`, and disable `:body-swipe-to-close="false"` whenever the sheet hosts wheel pickers or custom vertical scrollers:

```vue
<template>
  <ms-button @click="editing = true">Guarded Close</ms-button>
  <ms-popup
    v-model="editing"
    title="Edit Notes"
    close-btn
    :close-on-overlay-click="false"
    :body-swipe-to-close="false"
    :before-close="confirmLeave"
  >
    <text>The close button shows a spinner while the async guard resolves.</text>
  </ms-popup>
</template>

<script setup lang="ts">
const editing = ref(false)

async function confirmLeave(): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return true
}
</script>
```

::: details Cross-platform tips and gotchas
- Setting `max-height` mounts an internal `scroll-view` and mirrors an explicit `height` on Android so overflow clipping works reliably.
- Top and side drawers detect native navigation bars automatically and skip duplicate status-bar padding, adding top insets only on full-screen custom-navbar pages.
- Android hardware back keys and Web `Escape` keys share a LIFO overlay stack so nested popups dismiss one layer at a time.
- On HarmonyOS, a first-frame layout tick prevents blank `position: fixed` mounts; on tablets and foldables, center modals and sheets automatically constrain their max width.
- Pass `:body-swipe-to-close="false"` when embedding `<picker-view>` or nested lists so vertical gestures only close from the handle or header.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | Visibility state (`v-model` and `v-model:visible`) |
| placement | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` | `'bottom'` | Slide-in edge or center (alias `position` also supported) |
| title | `string` | `''` | Header title |
| showOverlay | `boolean` | `true` | Renders backdrop mask |
| closeOnOverlayClick | `boolean` | `true` | Dismisses on backdrop tap (alias `closeOnClickOverlay` also supported) |
| closeBtn | `boolean` | `false` | Displays top-right close button |
| round | `boolean` | `true` | Applies rounded corners |
| showHandle | `boolean \| null` | `null` | Shows top drag handle on bottom sheets (`null` enables for `bottom`) |
| swipeToClose | `boolean \| null` | `null` | Enables handle/header pull-to-close on bottom sheets (defaults to `showHandle`) |
| bodySwipeToClose | `boolean` | `true` | Allows pulling down from scroll top inside body to dismiss |
| beforeClose | `(() => Promise<boolean> \| boolean) \| null` | `null` | Sync or async guard before closing; return `false` to stay open |
| destroyOnClose | `boolean` | `true` | Unmounts content after closing; `false` retains internal state |
| maxHeight | `number \| string` | `''` | Max body height (for example `360` or `'60vh'`), enabling internal scroll |
| safeAreaInsetBottom | `boolean` | `true` | Reserves bottom safe-area inset for bottom and side sheets |
| safeAreaInsetTop | `boolean \| null` | `null` | Reserves top status-bar inset (`null` auto-detects native vs custom navbar) |
| haptic | `boolean` | `true` | Light haptic feedback on swipe-close and close button |
| keyboardAvoid | `boolean` | `true` | Pads bottom sheets upward when the soft keyboard opens |
| closeOnBack | `boolean` | `true` | Allows Android hardware back key to close this popup |
| closeOnEsc | `boolean \| null` | `null` | Web Escape dismissal (`null` follows `closeOnOverlayClick \|\| closeBtn`) |
| bodyPadding | `boolean` | `true` | Applies default `16px` body padding; set `false` for full-bleed panels |
| zIndex | `number` | `0` | Layer z-index (`0` auto-allocates from the layer stack) |
| customClass | `string` | `''` | Extra CSS class applied to the content panel |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible / update:modelValue | `(visible: boolean)` | Syncs visibility state |
| open | — | Fires after enter transition completes |
| close | — | Fires once dismissal starts and passes `beforeClose` |
| closed | — | Fires after exit transition finishes and layer hides |
| overlay-click | — | Fires when backdrop mask is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Main body content |
| header | Custom header bar replacing `title` and `closeBtn` |
| footer | Sticky footer pinned beneath the scrollable body when `maxHeight` is set |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the popup |
| `close()` | Triggers dismissal (respects `beforeClose`) |
