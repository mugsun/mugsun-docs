---
title: Toast
demo: pages/demo/feedback/toast
---

# Toast

Non-blocking lightweight status overlay supporting dark and elevated light appearances, persistent loading states, safe-area offsets, and zero-template imperative calls.

Use `ms-toast` for brief outcomes and request spinners; use [Modal](./modal) for user confirmations or [Snackbar](./snackbar) when an undo button is needed.

## Basic usage, themes, and light appearance

Supports `v-model` and `v-model:visible`. `theme="loading"` stays open automatically until dismissed, and `appearance="light"` switches to an elevated light card with semantic icons:

```vue
<template>
  <ms-button @click="ok = true">Success Toast</ms-button>
  <ms-button variant="outline" @click="loading = true">Loading Toast</ms-button>

  <ms-toast v-model="ok" theme="success" appearance="light" message="Saved successfully" />
  <ms-toast v-model:visible="loading" theme="loading" direction="vertical" message="Submitting..." show-overlay />
</template>

<script setup lang="ts">
const ok = ref(false)
const loading = ref(false)
</script>
```

## Placement, custom icon, and repeat triggers

Control vertical position via `placement`, override icons with `icon`, and increment `trigger-key` to restart the auto-dismiss timer for repeated identical messages:

```vue
<template>
  <ms-button @click="notifyBookmark">Bookmark</ms-button>
  <ms-toast
    v-model="visible"
    :trigger-key="seq"
    icon="star"
    direction="vertical"
    placement="top"
    message="Added to bookmarks"
  />
</template>

<script setup lang="ts">
const visible = ref(false)
const seq = ref(0)

function notifyBookmark(): void {
  seq.value += 1
  visible.value = true
}
</script>
```

## Imperative API (`showMsToast` / `showMsLoading`)

Trigger toasts and loading spinners without template markup via imperative helpers that fall back gracefully across dialog pages, `<ms-feedback-host />`, and native APIs:

```vue
<script setup lang="ts">
import { showMsToast, showMsLoading, hideMsLoading } from '@/uni_modules/ms-ui'

async function submitOrder(): Promise<void> {
  showMsLoading('Submitting...')
  try {
    await new Promise((resolve) => setTimeout(resolve, 600))
    showMsToast({ message: 'Order submitted', type: 'success' })
  } finally {
    hideMsLoading()
  }
}
</script>
```

::: details Cross-platform tips and gotchas
- `duration` defaults to `-1`, resolving to persistent (`0`) for `loading` and `2000ms` for all other themes.
- Without `show-overlay`, the root layer sets `pointer-events: none` so background taps pass through unimpeded even while a toast is visible.
- On App/Web, register `ms-feedback-dialog` in `pages.json` (`disableScroll: true`) for full custom UI above tabBar; otherwise it falls back to `<ms-feedback-host />` or native `uni.showToast` (see [Setup & Troubleshooting](/en/uniappx/troubleshooting)).
- When using `<ms-toast>` in template alongside imperative calls, import the `showMsToast` alias to avoid Vue `<script setup>` easycom name shadowing.
- On WeChat Mini Program native fallback, icon toasts longer than 14 display units automatically downgrade to `icon: 'none'` to prevent clipped captions.
- Top and bottom placements automatically add system safe-area padding, and HarmonyOS remounts the inner box when message length changes to clear residual multiline height.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible / modelValue | `boolean` | `false` | Visibility state (`v-model` and `v-model:visible`) |
| triggerKey | `number` | `0` | Incrementing restarts auto-dismiss countdown even for identical text |
| message | `string` | `''` | Toast caption (renders default slot when empty) |
| theme | `'default' \| 'success' \| 'warning' \| 'error' \| 'danger' \| 'loading'` | `'default'` | Semantic theme (`danger` aliases `error`) |
| appearance | `'dark' \| 'light'` | `'dark'` | Dark classic overlay or light elevated card with tinted semantic icon |
| icon | `string` | `''` | Custom icon name overriding default theme icon |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | Icon and caption layout direction |
| placement | `'top' \| 'middle' \| 'bottom'` | `'middle'` | Vertical position (alias `position` also supported) |
| duration | `number` | `-1` | Auto-close delay in ms; `0` persists, `-1` auto (`0` for `loading`, `2000` otherwise) |
| showOverlay | `boolean` | `false` | Renders backdrop mask to block background taps |
| haptic | `boolean` | `true` | Semantic haptic feedback for `success`, `warning`, and `error` |
| zIndex | `number` | `0` | Layer z-index (`0` auto-allocates above regular popups) |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible / update:modelValue | `(visible: boolean)` | Syncs visibility state |
| close | — | Fires on auto-dismiss or manual close |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom toast content rendered when `message` is empty |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `restartTimer()` | Restarts the auto-dismiss countdown (alias `resetTimer()` also supported) |
| `close()` | Dismisses immediately and clears pending timer |
