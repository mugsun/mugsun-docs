---
title: Barcode
demo: pages/demo/display/barcode
---

# Barcode

`ms-barcode` renders text as a one-dimensional barcode in seven encodings, including EAN-13 and Code 128.

## Basic usage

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | `string` | `''` | Text to encode |
| encode | `string` | `'ean13'` | Encoding: ean13 / ean8 / upca / code128 / code39 / itf25 / codabar |
| size | `string` | `'md'` | Size: sm / md / lg |
| showText | `boolean` | `true` | Whether to show readable text under the barcode |
