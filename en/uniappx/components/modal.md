---
title: Modal
demo: pages/demo/feedback/modal
---

# Modal

Centered modal dialog built for destructive confirmations, async server submissions with timeout recovery, and lightweight inline prompts.

For bottom option menus use [Action Sheet](./action-sheet), and for non-blocking status feedback use [Toast](./toast).

## Confirmation and danger theme

Works with `v-model` and `v-model:visible`. Mark irreversible actions with `theme="danger"`, or switch to `button-layout="vertical"` when button labels are long:

```vue
<template>
  <ms-button @click="visible = true">Delete Item</ms-button>
  <ms-modal
    v-model:visible="visible"
    title="Delete this record?"
    content="This action cannot be undone."
    theme="danger"
    confirm-text="Delete"
    show-cancel
    @confirm="onDelete"
  />
</template>

<script setup lang="ts">
const visible = ref(false)

function onDelete(): void {
  uni.showToast({ title: 'Deleted', icon: 'none' })
}
</script>
```

## Async confirmation (`beforeConfirm`)

Return a `Promise<boolean>` from `beforeConfirm` to run an API call before closing—the confirm button spins and all dismiss gestures lock automatically until it resolves:

```vue
<template>
  <ms-button @click="open = true">Async Submit</ms-button>
  <ms-modal
    v-model="open"
    title="Submit Approval"
    content="The request will be sent and closed automatically once accepted."
    show-cancel
    :before-confirm="handleBeforeConfirm"
    :before-confirm-timeout="10000"
  />
</template>

<script setup lang="ts">
const open = ref(false)

async function handleBeforeConfirm(): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  return true
}
</script>
```

## Built-in Prompt mode

Set `editable` to render an input inside the modal and receive the typed value in both `@confirm(value)` and `beforeConfirm(value)`.

```vue
<template>
  <ms-button variant="outline" @click="promptOpen = true">Rename</ms-button>
  <ms-modal
    v-model:visible="promptOpen"
    v-model:input-value="folderName"
    title="Rename Folder"
    editable
    input-placeholder="Enter new name"
    :input-maxlength="24"
    show-cancel
    @confirm="onRename"
  />
</template>

<script setup lang="ts">
const promptOpen = ref(false)
const folderName = ref('')

function onRename(val: string): void {
  uni.showToast({ title: 'Renamed to ' + val, icon: 'none' })
}
</script>
```

::: details Cross-platform tips and gotchas
- Content longer than 160 characters (or `scrollable` enabled) automatically wraps in a fixed-height `scroll-view` capped at 45% of viewport height so action buttons never clip off screen.
- While async confirmation is running, the close button, overlay tap, Escape key, and Android back button are locked automatically to prevent mid-request dismissal.
- `beforeConfirmTimeout` defaults to `15000` ms so stalled requests automatically release the loading lock instead of freezing the dialog.
- For imperative dialogs without template markup, import `showMsModal()` from `@/uni_modules/ms-ui` (avoids `<ms-modal>` easycom shadowing).
- Register `ms-feedback-dialog` in `pages.json` on App/Web to render above tabBar, or mount `<ms-feedback-host />` as fallback; see [Setup & Troubleshooting](/en/uniappx/troubleshooting).
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | Dialog visibility (`v-model` and `v-model:visible`) |
| title | `string` | `''` | Header title; empty renders a title-less dialog |
| content | `string` | `''` | Body copy |
| confirmText | `string` | `''` | Confirm button text (defaults to localized Confirm) |
| cancelText | `string` | `''` | Cancel button text (defaults to localized Cancel) |
| showCancel | `boolean` | `false` | Displays the cancel button |
| buttonLayout | `'flush' \| 'inset' \| 'horizontal' \| 'vertical'` | `'flush'` | Footer button layout: `flush` full-width hairline (default, `horizontal` alias), `inset` padded buttons, or `vertical` stack |
| theme | `'default' \| 'danger' \| 'error'` | `'default'` | Confirm button semantic theme |
| closeBtn | `boolean` | `false` | Displays top-right close button |
| closeOnOverlayClick | `boolean` | `false` | Dismisses on overlay tap (alias `closeOnClickOverlay` also supported) |
| closeOnConfirm | `boolean` | `true` | Auto-closes after confirm succeeds |
| confirmLoading | `boolean` | `false` | Controlled confirm loading spinner |
| confirmDisabled | `boolean` | `false` | Disables confirm button |
| editable | `boolean` | `false` | Enables built-in Prompt text input |
| inputValue | `string` | `''` | Prompt input value (`v-model:input-value`) |
| inputPlaceholder | `string` | `''` | Prompt placeholder text |
| inputMaxlength | `number` | `-1` | Prompt max length |
| inputType | `'text' \| 'number' \| 'digit' \| 'idcard' \| 'password'` | `'text'` | Prompt input type |
| beforeConfirm | `((value?: string) => Promise<boolean> \| boolean) \| null` | `null` | Async or sync guard before confirm; return `false` to stay open |
| beforeConfirmTimeout | `number` | `15000` | Safety timeout in ms before unlocking pending `beforeConfirm` (`0` disables) |
| scrollable | `boolean` | `false` | Forces scrollable body (auto-enabled past 160 chars) |
| maxContentHeight | `number` | `240` | Maximum scroll body height (px) |
| haptic | `boolean` | `true` | Haptic feedback on actions |
| closeOnBack | `boolean` | `true` | Allows hardware back key to close (locked while loading) |
| zIndex | `number` | `0` | Layer z-index (`0` auto-allocates from stack) |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible / update:modelValue | `(visible: boolean)` | Syncs dialog visibility |
| update:inputValue | `(value: string)` | Syncs Prompt input value |
| confirm | `(value?: string)` | Fires on confirm; passes input text when `editable` is `true` |
| cancel | — | Fires when cancel is tapped |
| close | — | Fires when dialog closes |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom content rendered below body text and Prompt input |
