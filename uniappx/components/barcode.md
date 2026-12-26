---
title: Barcode 条码
demo: pages/demo/display/barcode
---

# Barcode 条码

`ms-barcode` 把文本画成一维条码，支持 EAN-13、Code 128 等七种编码。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 常用制式 -->
  <ms-barcode value="6970980210024" encode="ean13" />
  <ms-barcode value="abc125698" encode="code128" />
  <ms-barcode value="CODE39" encode="code39" size="sm" />
  <!-- 尺寸与隐藏文字 -->
  <ms-barcode value="6970980210024" encode="ean13" size="sm" :show-text="false" />
  <ms-barcode value="MS2026" encode="code128" size="lg" />
</template>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | `''` | 要编码的文本 |
| encode | `string` | `'ean13'` | 编码方式：ean13 / ean8 / upca / code128 / code39 / itf25 / codabar |
| size | `string` | `'md'` | 尺寸：sm / md / lg |
| showText | `boolean` | `true` | 是否在条码下方显示可读文案 |
