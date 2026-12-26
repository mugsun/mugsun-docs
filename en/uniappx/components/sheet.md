---
title: Sheet
demo: pages/demo/basic/sheet
---

# Sheet

`ms-sheet` is a card-like container with configurable background, corner radius, padding and margin, plus an optional border and shadow.

With `url` set, a tap navigates to that page; without it, a tap fires the `click` event.

## Basic usage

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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| variant | `'default' \| 'muted' \| 'primary'` | `'default'` | Background: default / muted / primary |
| radius | `'md' \| 'lg'` | `'lg'` | Corner radius: md / lg |
| padding | `'none' \| 'md' \| 'lg'` | `'md'` | Padding: none / md / lg |
| margin | `'none' \| 'page'` | `'none'` | Margin: none / page (page margin) |
| bordered | `boolean` | `false` | Whether to show border |
| shadow | `boolean` | `false` | Whether to show a shadow |
| loading | `boolean` | `false` | Whether to show the loading state; taps are ignored while loading |
| url | `string` | `''` | Page path to navigate to on tap |
| pressable | `boolean` | `false` | Whether it has a pressed effect; always on when `url` is set |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap; not fired when `url` is set or while loading |

## Slots

| Slot | Description |
| --- | --- |
| default | Container content |
