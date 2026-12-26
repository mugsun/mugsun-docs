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
  <!-- 文档渲染 -->
  <ms-markdown :value="doc" @link="onLink" @image="onImage" @parsed="onParsed" />
  <!-- 任务、图片与字号 -->
  <ms-markdown :value="richDoc" selectable :font-size="15" @image="onImage" @link="onLink" />
</template>

<script setup lang="ts">
const docA =

const doc = ref(docA)

const richDoc = ref(
  '### 任务与配图\n\n' +
    '- [x] 完成块级与行内解析\n' +
    '- [ ] 补齐自定义主题扩展\n\n' +
    '![演示封面](/static/demo-cover.png)\n',
)

function onLink(payload: Record<string, any>) : void {
  console.log('onLink')
}

function onImage(payload: Record<string, any>) : void {
  console.log('onImage')
}

function onParsed(_payload: Record<string, any>): void {}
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
| link | `payload: UTSJSONObject` | Fires when a link is tapped; `payload` has `text` and `href`. The component does not navigate, so handle it yourself |
| image | `payload: UTSJSONObject` | Fires when an image is tapped; `payload` has `alt` and `src` |
| parsed | `payload: UTSJSONObject` | Fires after the content is parsed; `payload.blocks` is the number of blocks |
