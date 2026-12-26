---
title: Footer Bar
demo: pages/demo/nav/footer-bar
---

# Footer Bar

Sticky bottom action container with safe-area inset, auto-measured placeholder, and keyboard avoidance.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-footer-bar
    :fixed="false"
    :border="false"
    :safe-area-inset-bottom="false"
    primary-text="保存设置"
    @primary-click="onAction('inline-save')"
  />
</template>

<script setup lang="ts">
function onAction(tag: string): void {
  console.log('onAction', tag)
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Prefer toggling `visible` over `v-if` so fixed bottom bars do not lose layout positioning on remount.
- Supplying the default slot replaces the entire bar row; use `#left` to add summary info or icons beside the built-in action buttons.
- On tablets and foldables, the inner bar constrains its max width and centers itself while the backdrop spans full width.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `true` | Controls bar visibility via `v-show` to avoid fixed-layout remount glitches on HarmonyOS |
| fixed | `boolean` | `true` | Pins the bar to the bottom of the viewport |
| placeholder | `boolean` | `true` | Renders an equal-height flow spacer when `fixed` is `true` |
| border | `boolean` | `true` | Renders a top hairline divider |
| bordered | `boolean \| null` | `null` | Alias for `border`; takes precedence when explicitly set |
| safeAreaInsetBottom | `boolean` | `true` | Adds bottom safe-area inset padding |
| primaryText | `string` | `''` | Quick primary button label (used when the default slot is omitted) |
| primaryTheme | `'primary' \| 'danger' \| 'success' \| 'warning'` | `'primary'` | Theme color of the quick primary button |
| primaryLoading | `boolean` | `false` | Shows a loading spinner on the primary button |
| primaryDisabled | `boolean` | `false` | Disables the quick primary button |
| secondaryText | `string` | `''` | Quick secondary button label (used when the default slot is omitted) |
| secondaryLoading | `boolean` | `false` | Shows a loading spinner on the secondary button |
| secondaryDisabled | `boolean` | `false` | Disables the quick secondary button |
| keyboardAvoid | `boolean` | `false` | Lifts the fixed bar above the soft keyboard when open |
| zIndex | `number` | `400` | Fixed positioning `z-index` |
| ariaLabel | `string` | `''` | Accessible `toolbar` label (auto-localized when empty) |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| primary-click | — | Emitted when the quick primary button is tapped |
| secondary-click | — | Emitted when the quick secondary button is tapped |

## Slots

| Slot | Description |
| --- | --- |
| default | Replaces the entire bar content, overriding `#left` and the built-in quick buttons |
| left | Leading auxiliary region beside the built-in primary/secondary buttons (e.g. price summary or icon actions) |

## Methods

| Method | Description |
| --- | --- |
| `getHeight(): number` | Returns the measured total bar height in px (falls back to an estimate including safe area) |
| `measure(): void` | Re-measures the rendered bar height asynchronously and syncs the placeholder height |
