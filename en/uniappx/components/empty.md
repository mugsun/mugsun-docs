---
title: Empty
demo: pages/demo/basic/empty
---

# Empty

Placeholder feedback for empty lists, loading states, errors, or end-of-list indicators.

## Basic Usage

Renders a default icon and message without props, or customize `icon` and `description`.

```vue
<template>
  <ms-empty />
  <ms-empty icon="search" description="No matching results" />
</template>
```

## Multiple States

Switch `status` among `empty`, `loading`, `error`, and `more`.

```vue
<template>
  <ms-empty
    :status="status"
    title="No data yet"
    description="Pull down to refresh later"
    error-text="Network error, please retry"
    more-text="No more items"
    action-text="Reload"
    @action="onRetry"
  />
</template>

<script setup lang="ts">
type EmptyStatus = 'empty' | 'loading' | 'error' | 'more'

const status = ref('empty' as EmptyStatus)

function onRetry(): void {
  status.value = 'loading'
}
</script>
```

## Illustration and Action

Use `image` for custom illustrations and `action-text` for a primary action button.

```vue
<template>
  <ms-empty
    image="/static/empty-illustration.svg"
    title="No records"
    description="Create your first item to get started"
    action-text="Create now"
    @action="onCreate"
  />
</template>

<script setup lang="ts">
function onCreate(): void {
  uni.showToast({ title: 'Create now', icon: 'none' })
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| status | `'empty' \| 'loading' \| 'error' \| 'more'` | `'empty'` | Display state |
| title | `string` | `''` | Optional heading (`empty` / `error`) |
| description | `string` | `''` | Supporting text |
| icon | `string` | `'inbox-line'` | Icon name; pass `'none'` to hide |
| image | `string` | `''` | Illustration path (takes priority over `icon`) |
| actionText | `string` | `''` | Action button label |
| emptyText | `string` | `'No data'` | Fallback text when title and description are empty |
| errorText | `string` | `'Failed to load'` | Fallback text for `status="error"` |
| moreText | `string` | `'No more data'` | Text for `status="more"` |
| loadingText | `string` | `'Loading...'` | Text for `status="loading"` |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| action | — | Emitted when the action button is tapped |

## Slots

| Slot | Description |
| --- | --- |
| image | Custom icon or illustration area |
| description | Custom heading and description area |
| action | Custom trailing action area |
