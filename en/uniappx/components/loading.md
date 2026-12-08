---
title: Loading
demo: pages/demo/basic/loading
---

# Loading

Spinner and label indicator for loading or pending states.

## Basic Usage

Supports icon-only, horizontal, vertical, and text-only layouts.

```vue
<template>
  <ms-loading text="" />
  <ms-loading layout="horizontal" text="Loading..." />
  <ms-loading layout="vertical" text="Loading..." />
  <ms-loading :indicator="false" text="Loading..." />
</template>
```

## Sizes

Choose from `sm`, `md`, and `lg` via `size`.

```vue
<template>
  <ms-loading size="sm" text="Small" />
  <ms-loading size="md" text="Medium" />
  <ms-loading size="lg" text="Large" />
</template>
```

## Tones and Paused State

Switch `tone` (`default`, `primary`, `inverse`) or freeze the spinner with `paused`.

```vue
<template>
  <ms-loading tone="primary" layout="horizontal" text="Primary" />
  <ms-loading tone="inverse" layout="horizontal" text="Inverse" />
  <ms-loading :paused="true" layout="horizontal" text="Paused" />
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| text | `string` | `'Loading...'` | Label text; empty string renders spinner only |
| layout | `'horizontal' \| 'vertical'` | `'vertical'` | Arrangement of spinner and label |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Indicator size |
| tone | `'default' \| 'primary' \| 'inverse'` | `'default'` | Color tone |
| indicator | `boolean` | `true` | Show spinner |
| paused | `boolean` | `false` | Pause spinner animation |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom label content replacing `text` |
