---
title: Modal
demo: pages/demo/feedback/modal
---

# Modal

A centered dialog for important notices and user confirmations.

## Basic Usage

Renders a single confirm button by default; set `show-cancel` for confirmation dialogs.

```vue
<template>
  <ms-button @click="visible = true">Confirm dialog</ms-button>
  <ms-modal
    v-model:visible="visible"
    title="Confirm submission"
    content="Your changes will enter review. Continue?"
    show-cancel
    @confirm="onConfirm"
  />
</template>

<script setup lang="ts">
const visible = ref(false)

function onConfirm(): void {
  uni.showToast({ title: 'Confirmed', icon: 'none' })
}
</script>
```

## Destructive and Vertical Layout

Use `theme="danger"` for destructive actions and `button-layout="vertical"` to stack actions.

```vue
<template>
  <ms-modal
    v-model:visible="visible"
    title="Delete this record?"
    content="This action cannot be undone."
    theme="danger"
    confirm-text="Delete"
    show-cancel
  />
</template>

<script setup lang="ts">
const visible = ref(false)
</script>
```

## Custom Content

Place inputs or custom nodes inside the default slot.

```vue
<template>
  <ms-modal v-model:visible="visible" title="Add note" show-cancel>
    <ms-input v-model="remark" placeholder="Enter a note" />
  </ms-modal>
</template>

<script setup lang="ts">
const visible = ref(false)
const remark = ref('')
</script>
```

## Async Confirm

Disable `close-on-confirm` and bind `confirm-loading`, then close manually when finished.

```vue
<template>
  <ms-modal
    v-model:visible="visible"
    title="Async submit"
    content="Closes automatically after the request completes."
    show-cancel
    :close-on-confirm="false"
    :confirm-loading="loading"
    @confirm="onConfirm"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const loading = ref(false)

function onConfirm(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    visible.value = false
  }, 900)
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Controls visibility (`v-model:visible`) |
| title | `string` | `''` | Dialog title; omit for titleless dialog |
| content | `string` | `''` | Body message |
| confirmText | `string` | `'OK'` | Confirm button label |
| cancelText | `string` | `'Cancel'` | Cancel button label |
| showCancel | `boolean` | `false` | Show cancel button |
| buttonLayout | `'horizontal' \| 'vertical'` | `'horizontal'` | Button arrangement |
| theme | `'default' \| 'danger'` | `'default'` | Confirm button theme |
| closeBtn | `boolean` | `false` | Show top-right close button |
| closeOnOverlayClick | `boolean` | `false` | Dismiss when tapping backdrop |
| closeOnConfirm | `boolean` | `true` | Auto-close after confirm click |
| confirmLoading | `boolean` | `false` | Loading state on confirm button |
| zIndex | `number` | `1000` | Stacking order |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| update:visible | `(visible: boolean)` | Emitted when visibility changes |
| confirm | — | Emitted when confirm is tapped |
| cancel | — | Emitted when cancel is tapped |
| close | — | Emitted when closed |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom body content below `content` |
