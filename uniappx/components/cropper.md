---
title: Cropper 图片裁剪
demo: pages/demo/display/cropper
---

# Cropper 图片裁剪

支持手势拖动缩放与多比例裁剪框的跨端图片裁剪组件。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 头像与比例裁切 -->
  <ms-cropper
    ref="cropperRef"
    v-model:src="cropSrc"
    v-model:ratio="ratio"
    v-model:circle-guide="circleGuide"
    @confirm="onConfirm"
  />
  <!-- 默认空态占位 -->
  <ms-cropper />
</template>

<script setup lang="ts">
const samples = ['/static/demo-cover-arch.jpg', '/static/demo-cover-coast.jpg', '/static/demo-cover-coffee.jpg']

const cropSrc = ref(samples[0])

const ratio = ref('1:1')

function onConfirm(payload: any) : void {
  console.log('onConfirm')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| src | `string` | - | 待裁切图片地址（支持 v-model:src；默认空串并展示空态选图占位，绝不写死演示站路径） |
| modelValue | `string \| null` | - | 兼容默认 v-model（与 src 双向同步） |
| ratio | `string` | - | 默认宽高比预设（支持 v-model:ratio） |
| ratioOptions | `any[] \| null` | - | 自定义比例选项列表 |
| circleGuide | `boolean` | - | 是否启用圆形头像参考框提示 |
| showCircleToggle | `boolean` | - | 是否显示圆形参考切换按钮 |
| height | `number` | - | 舞台高度（px） |
| showRatios | `boolean` | - | 是否显示比例切换栏 |
| allowChoose | `boolean` | - | 是否允许内部一键从相册换图 |
| quality | `number` | - | 输出质量 0–1 |
| maxScale | `number` | - | 最大缩放倍率 |
| hideRotate | `boolean` | - | 是否隐藏旋转按钮 |
| hideFlip | `boolean` | - | 是否隐藏镜像翻转按钮 |
| resizable | `boolean` | - | 是否允许拖拽四角缩放裁剪框 |
| emptyText | `string` | - | 空态占位提示文案 |
| haptic | `boolean` | - | 轻触觉反馈 |
| customClass | `string` | - | 外部自定义样式类 |

## 事件

| 事件 | 说明 |
| --- | --- |
| cancel | 触发 `cancel` 事件 |
| change | 触发 `change` 事件 |
| choose | 触发 `choose` 事件 |
| confirm | 触发 `confirm` 事件 |
| error | 触发 `error` 事件 |
| update:circleGuide | 触发 `update:circleGuide` 事件 |
| update:modelValue | 触发 `update:modelValue` 事件 |
| update:ratio | 触发 `update:ratio` 事件 |
| update:src | 触发 `update:src` 事件 |

## 方法

| 方法 | 说明 |
| --- | --- |
| chooseImage() | 实例方法 `chooseImage` |
| confirm() | 实例方法 `confirm` |
| reset() | 实例方法 `reset` |
| rotate() | 实例方法 `rotate` |
| setSource() | 实例方法 `setSource` |
