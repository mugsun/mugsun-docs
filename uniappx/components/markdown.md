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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | `''` | Markdown 源文本 |
| fontSize | `number` | `14` | 正文字号（px） |
| showCodeLang | `boolean` | `true` | 代码块是否显示语言标签 |
| selectable | `boolean` | `false` | 正文是否可以选中 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| link | `payload: UTSJSONObject` | 点击链接时触发，`payload` 含 `text` 和 `href`；组件不做跳转，需要自行处理 |
| image | `payload: UTSJSONObject` | 点击图片时触发，`payload` 含 `alt` 和 `src` |
| parsed | `payload: UTSJSONObject` | 内容解析完成后触发，`payload.blocks` 是解析出的块数 |
