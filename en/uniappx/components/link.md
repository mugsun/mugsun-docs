---
title: Link
demo: pages/demo/basic/link
---

# Link

`ms-link` is a text link with primary theme by default, optional underline, prefix/suffix icons and vertical centering in inline rows.

With `href` set, a tap navigates to an in-app page using `openType`; on Web, external `http(s)://` URLs open automatically in a new tab.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- Out-of-the-box -->
  <ms-link @click="onTap">View details</ms-link>
  <ms-link content="Via content prop" />

  <!-- Themes, underline and icons -->
  <ms-link theme="default">Default</ms-link>
  <ms-link theme="success">Success</ms-link>
  <ms-link theme="danger">Danger</ms-link>
  <ms-link underline>Underlined</ms-link>
  <ms-link icon="information-line">Help</ms-link>
  <ms-link suffix-icon="chevron-forward" href="/pages/demo/basic/button">Open button demo</ms-link>

  <!-- Inline with checkbox -->
  <view style="flex-direction: row; align-items: center;">
    <ms-checkbox v-model="agreed">I agree to the</ms-checkbox>
    <ms-link size="sm" @click="onTap">Terms of Service</ms-link>
  </view>
</template>

<script setup lang="ts">
const agreed = ref(true)

function onTap(): void {
  console.log('link clicked')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'warning' \| 'success'` | `'primary'` | Theme color |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |
| underline | `boolean` | `false` | Whether to show underline |
| disabled | `boolean` | `false` | Whether disabled |
| href | `string` | `''` | In-app page path or external URL (external `http(s)://` opens in a new tab on Web) |
| openType | `'navigate' \| 'redirect' \| 'switchTab' \| 'reLaunch'` | `'navigate'` | Navigation mode: navigate / redirect / switchTab / reLaunch |
| icon | `string` | `''` | Prefix icon name |
| suffixIcon | `string` | `''` | Suffix icon name |
| content | `string` | `''` | Link text, used when the default slot is empty |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap, not while disabled; with `href` set it fires before navigating |

## Slots

| Slot | Description |
| --- | --- |
| default | Link text; `content` by default |
