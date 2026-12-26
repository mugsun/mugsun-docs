---
title: Markdown
demo: pages/demo/media/markdown
---

# Markdown

`ms-markdown` renders common Markdown syntax natively, with no third-party dependencies and no webview.

This is an optional plugin. Install `uni_modules/ms-markdown` separately; it depends on `ms-ui`.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认文档渲染 -->
  <ms-markdown
    :value="doc"
    @link="onLink"
    @image="onImage"
    @parsed="onParsed"
    @copy-code="onCopyCode"
  />
  <!-- 流式光标、交互任务与配图 -->
  <ms-markdown
    :value="richDoc"
    :streaming="streaming"
    selectable
    @image="onImage"
    @link="onLink"
    @task-toggle="onTaskToggle"
  />
  <!-- 空态与多语言 -->
  <ms-markdown :value="codeSnippet" @copy-code="onCopyCode" />
  <ms-markdown value="" />
</template>

<script setup lang="ts">
const docA =

const taskDoneA = ref(true)

const taskDoneB = ref(false)

const codeSnippet = '```ts\nexport const version = "5.39"\n```'

const doc = ref(docA)

const richDoc = computed((): string => {
  const mA = taskDoneA.value ? 'x' : ' '
  const mB = taskDoneB.value ? 'x' : ' '
  return (
    '### 任务与配图\n\n' +
    '- [' + mA + '] 完成块级与行内解析\n' +
    '- [' + mB + '] 补齐自定义主题扩展\n\n' +
    '![演示封面](/static/demo-cover-coast.jpg)\n'
  )
})

const streaming = ref(false)

function onLink(payload: Record<string, any>) : void {
  console.log('onLink')
}

function onImage(payload: Record<string, any>) : void {
  console.log('onImage')
}

function onParsed(_payload: Record<string, any>): void {}

function onCopyCode(payload: Record<string, any>) : void {
  console.log('onCopyCode')
}

function onTaskToggle(payload: Record<string, any>) : void {
  console.log('onTaskToggle')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `string` | `''` | Markdown source text |
| fontSize | `number` | `14` | Body font size (px) |
| showCodeLang | `boolean` | `true` | Whether code blocks show the language label |
| selectable | `boolean` | `false` | Whether the body text can be selected |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| link | `payload: Record<string, any>` | Fires when a link is tapped; `payload` has `text` and `href`. The component does not navigate, so handle it yourself |
| image | `payload: Record<string, any>` | Fires when an image is tapped; `payload` has `alt` and `src` |
| parsed | `payload: Record<string, any>` | Fires after the content is parsed; `payload.blocks` is the number of blocks |
