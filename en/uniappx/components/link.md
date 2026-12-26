---
title: Link
demo: pages/demo/basic/link
---

# Link

Text navigation link with themes, underline and icons.

## Themes

```vue
<template>
  <ms-link>Primary</ms-link>
  <ms-link theme="default">Default</ms-link>
  <ms-link theme="success">Success</ms-link>
  <ms-link theme="warning">Warning</ms-link>
  <ms-link theme="danger">Danger</ms-link>
</template>
```

## Size and underline

```vue
<template>
  <ms-link size="sm" underline>Small link</ms-link>
  <ms-link size="md" underline>Medium link</ms-link>
  <ms-link size="lg" underline>Large link</ms-link>
</template>
```

## Icons and disabled

```vue
<template>
  <ms-link icon="information-circle">Help</ms-link>
  <ms-link suffix-icon="chevron-forward">More</ms-link>
  <ms-link disabled>Disabled</ms-link>
</template>
```

## Navigation

```vue
<template>
  <ms-link href="/pages/demo/basic/button" suffix-icon="chevron-forward">Button demo</ms-link>
  <ms-link href="https://docs.mugsun.com" underline>Official docs</ms-link>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| theme | `'default' \| 'primary' \| 'danger' \| 'warning' \| 'success'` | `'primary'` | Theme color |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | Size |
| underline | `boolean` | `false` | Show underline |
| disabled | `boolean` | `false` | Disabled state |
| href | `string` | `''` | In-app page path or external URL (external `http(s)://` opens in a new tab on Web) |
| openType | `'navigate' \| 'redirect' \| 'switchTab' \| 'reLaunch'` | `'navigate'` | Navigation mode |
| icon | `string` | `''` | Prefix icon name |
| suffixIcon | `string` | `''` | Suffix icon name |
| content | `string` | `''` | Fallback text when default slot is empty |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| click | — | Fires on tap before navigation; ignored when disabled |

## Slots

| Slot | Description |
| --- | --- |
| default | Link text; falls back to `content` |
