---
title: Editor
demo: pages/demo/media/editor
---

# Editor

`ms-editor` is a Markdown source editor made of a toolbar that inserts markup, a source input area, and a live preview rendered by [`ms-markdown`](./markdown).

This is an optional plugin. Install `uni_modules/ms-editor` separately; it depends on `ms-ui`, and the preview also uses the [`ms-markdown`](./markdown) plugin.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 编辑与预览 -->
  <ms-editor ref="richEditor" v-model="draft" show-count :maxlength="800" @command="onCommand" @change="onChange" @clear="onClear" @copy="onCopy" />
  <!-- 只读与自定义工具条 -->
  <ms-editor v-model="notes" />
  <ms-editor v-model="notes" :toolbar="slimToolbar" :show-preview="false" :height="110" />
  <ms-editor :model-value="draft" read-only :height="140" />
  <!-- 键盘避让与高度监听 -->
  <ms-editor
    v-model="kbDraft"
    :toolbar="slimToolbar"
    :show-preview="false"
    :height="120"
    :adjust-position="adjustPosOn"
    :cursor-spacing="24"
    @keyboardheightchange="onKeyboardHeightChange"
  />
</template>

<script setup lang="ts">
const adjustPosOn = ref(true)

const draft = ref(
  '## 发布说明\n\n本次新增 **图表** 与 *Markdown* 渲染。\n\n- 支持折线与柱状\n- 支持饼图与环形\n',
)

const kbDraft = ref('输入长篇内容时，移动端键盘弹起将自动避让当前焦点。\n')

const notes = ref('- 待办一\n- 待办二\n')

const slimToolbar = ref(['bold', 'list', 'link', 'task', 'clear'] as string[])

function onCommand(payload: Record<string, any>) : void {
  console.log('onCommand')
}

function onChange(_payload: Record<string, any>): void {}

function onClear() : void {
  console.log('onClear')
}

function onCopy(payload: Record<string, any>) : void {
  console.log('onCopy')
}

function onKeyboardHeightChange(evt: any) : void {
  console.log('onKeyboardHeightChange')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | Markdown source; bind with `v-model` |
| height | `number` | `220` | Height of the source area (px) |
| placeholder | `string` | `'输入 Markdown…'` | Placeholder; the default is Chinese for "Enter Markdown…" |
| readOnly | `boolean` | `false` | Whether read-only; the toolbar is hidden when read-only |
| showPreview | `boolean` | `true` | Whether to show preview |
| toolbar | `string[]` | `['bold', 'italic', 'strike', 'code', 'h2', 'quote', 'list', 'link']` | Toolbar buttons, chosen from bold / italic / strike / code / h2 / h3 / quote / list / task / link / image / table / hr / clear |
| maxlength | `number` | `20000` | Max source length; -1 unlimited (still subject to platform textarea limits) |
| showCount | `boolean` | `false` | Whether to show character count |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:modelValue | `value: string` | Fires when the source changes; used by `v-model` |
| command | `payload: Record<string, any>` | Fires when a toolbar button is tapped; `payload.name` is the button name |
| change | `payload: Record<string, any>` | Fires when the source changes; `payload.length` is the current character count |
| clear | — | Fires when the content is cleared, by the toolbar clear button or the `clear()` method |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `insertText(text: string)` | Inserts text at the cursor |
| `getValue(): string` | Returns the current source |
| `clear()` | Clears the content |
