---
title: Markdown
demo: pages/demo/media/markdown
---

# Markdown

`ms-markdown` 以原生方式渲染 Markdown 的常用语法，不依赖第三方库，也不使用 webview。

这是可选插件，需要单独安装 `uni_modules/ms-markdown`，并依赖 `ms-ui`。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | `''` | Markdown 源文本 |
| fontSize | `number` | `14` | 正文字号（px） |
| showCodeLang | `boolean` | `true` | 代码块是否显示语言标签 |
| selectable | `boolean` | `false` | 正文是否可以选中 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| link | `payload: Record<string, any>` | 点击链接时触发，`payload` 含 `text` 和 `href`；组件不做跳转，需要自行处理 |
| image | `payload: Record<string, any>` | 点击图片时触发，`payload` 含 `alt` 和 `src` |
| parsed | `payload: Record<string, any>` | 内容解析完成后触发，`payload.blocks` 是解析出的块数 |
