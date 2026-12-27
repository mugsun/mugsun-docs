---
title: Chat Composer
demo: pages/demo/media/chat-composer
---

# Chat Composer

Sticky chat input bar for AI and IM supporting attachments, voice toggle, and stop action.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-chat-composer
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
    :bordered="false"
    @send="onSend"
  />
  <ms-chat-composer
    v-model="previewDraft"
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
    show-count
    :maxlength="200"
    @send="onPreviewSend"
  >
    <template #toolbar>
      <ms-tag :theme="deepThink ? 'primary' : 'default'" size="sm" checkable :checked="deepThink" @click="toggleDeepThink">深度思考</ms-tag>
    </template>
  </ms-chat-composer>
  <ms-chat-composer
    model-value=""
    placeholder="当前会话已归档，暂不可输入"
    :disabled="true"
    :safe-area-inset-bottom="false"
    :keyboard-avoid="false"
  />
</template>

<script setup lang="ts">
const deepThink = ref(true)

const previewDraft = ref('帮我整理本周发布清单与回归要点')

function onSend(text: string) : void {
  console.log('onSend')
}

function onPreviewSend(text: string) : void {
  console.log('onPreviewSend')
}

function toggleDeepThink(): void {
  deepThink.value = !deepThink.value
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- The text area auto-grows with multi-line input and caps smoothly at `120px` so long drafts never push the page off-screen.
- Setting `streaming` replaces the send arrow with a stop square button that emits `stop`.
- Desktop Web supports `Enter` to send and `Shift+Enter` for newlines while ignoring active IME composition.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Two-way bound input text (supports `v-model`) |
| placeholder | `string` | `'问点什么…'` | Input placeholder text (auto-localized by locale) |
| streaming | `boolean` | `false` | Shows the stop button in place of send while an AI response is streaming |
| disabled | `boolean` | `false` | Disables text editing and the send/stop button |
| maxlength | `number` | `2000` | Maximum character length (values `<= 0` disable the counter) |
| showCount | `boolean` | `false` | Always displays the character counter; when `false`, appears automatically once length reaches 90% of `maxlength` |
| clearOnSend | `boolean` | `false` | Automatically clears the draft and resets input height after emitting `send` |
| autoFocus | `boolean` | `false` | Focuses the text input automatically on mount |
| holdKeyboard | `boolean` | `true` | Keeps the soft keyboard open when tapping send or stop (App and Mini Program) |
| enterToSend | `boolean` | `true` | Enables `Enter` to send and `Shift+Enter` for newline on desktop Web |
| safeAreaInsetBottom | `boolean` | `true` | Reserves bottom safe-area padding when the soft keyboard is closed |
| keyboardAvoid | `boolean` | `true` | Automatically pads the bottom by keyboard height on non-Web platforms |
| bordered | `boolean` | `true` | Shows a top hairline divider |
| haptic | `boolean` | `true` | Triggers haptic feedback on send (`light`) or stop (`medium`) |
| customClass | `string` | `''` | Extra CSS class appended to the root element |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `(value: string)` | Fires on input edits, `clear()`, or `clearOnSend` reset for `v-model` |
| send | `(text: string)` | Fires on send tap or submit when trimmed text is non-empty, passing the trimmed string |
| stop | — | Fires when the stop button is tapped while `streaming` is `true` |
| focus | `(event: any)` | Fires when the underlying `<textarea>` receives focus |
| blur | `(event: any)` | Fires when the underlying `<textarea>` loses focus |

## Slots

| Slot | Description |
| --- | --- |
| top | Area stacked above the input pill (ideal for `<ms-attachment-bar>` or reply quote bars) |
| prefix | Leading inline controls inside the input box (e.g. voice switch or `+` menu button) |
| suffix | Trailing inline controls right before the send/stop button |
| toolbar | Footer toolbar row below the input box, aligned opposite the character counter |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `clear()` | Clears the draft text, resets input height to minimum, and emits `update:modelValue('')` |
| `blur()` | Removes focus and dismisses the soft keyboard (blurs `<textarea>` on Web; calls `uni.hideKeyboard()` elsewhere) |
