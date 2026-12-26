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
  <!-- 默认样式 -->
  <ms-barcode value="6970980210024" />
  <!-- 制式切换 -->
  <ms-barcode
    ref="barRef"
    :value="currentPreset.value"
    :encode="currentPreset.encode"
    copyable
    @click="onBarcodeClick"
    @copy="onCopyBarcode"
    @save="onSaveBarcode"
  />
  <!-- 尺寸与隐藏文字 -->
  <ms-barcode value="6970980210024" encode="ean13" size="sm" :show-text="false" />
  <ms-barcode value="MS2026" encode="code128" size="lg" />
  <ms-barcode value="INVALID-中文" encode="ean13" size="sm" @error="onErrorBarcode" />
</template>

<script setup lang="ts">
type BarcodePreset = {
  label: string
  encode: BarcodeEncodeKind
  value: string
}

const activeIdx = ref(0)

const presets: BarcodePreset[] = [
  { label: 'EAN-13', encode: 'ean13', value: '6970980210024' } as BarcodePreset,
  { label: 'Code128', encode: 'code128', value: 'MS20260401' } as BarcodePreset,
  { label: 'Code39', encode: 'code39', value: 'CODE39' } as BarcodePreset,
  { label: 'EAN-8', encode: 'ean8', value: '96385074' } as BarcodePreset,
  { label: 'UPC-A', encode: 'upca', value: '036000291452' } as BarcodePreset,
  { label: 'ITF-25', encode: 'itf25', value: '12345678' } as BarcodePreset,
  { label: 'Codabar', encode: 'codabar', value: 'A123456A' } as BarcodePreset,
]

const currentPreset = computed((): BarcodePreset => presets[activeIdx.value])

function onBarcodeClick() : void {
  console.log('onBarcodeClick')
}

function onCopyBarcode(val: string) : void {
  console.log('onCopyBarcode')
}

function onSaveBarcode(payload: Record<string, any>) : void {
  console.log('onSaveBarcode')
}

function onErrorBarcode(payload: Record<string, any>) : void {
  console.log('onErrorBarcode')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string` | `''` | 要编码的文本 |
| encode | `string` | `'ean13'` | 编码方式：ean13 / ean8 / upca / code128 / code39 / itf25 / codabar |
| size | `string` | `'md'` | 尺寸：sm / md / lg |
| showText | `boolean` | `true` | 是否在条码下方显示可读文案 |
