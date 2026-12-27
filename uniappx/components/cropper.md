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
const cropperRef = ref<any>(null)
const samples = ['/static/demo-cover-arch.jpg', '/static/demo-cover-coast.jpg', '/static/demo-cover-coffee.jpg']
const cropSrc = ref(samples[0])
const ratio = ref('1:1')
const circleGuide = ref(false)

function onConfirm(payload: { src: string; width: number; height: number }): void {
  console.log('onConfirm', payload)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- 切换比例会原地重算裁切框，保留已完成的缩放、旋转与翻转状态。
- 开启 `circleGuide` 会自动锁至 `1:1`，切到其他比例时自动关闭圆形参考。
- 微信小程序走 `uni.chooseMedia`，其余端走 `uni.chooseImage`，用户取消不派发 `error`。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| src | `string` | `''` | 待裁切图片地址（支持 `v-model:src`）；为空时展示空态选图占位 |
| modelValue | `string \| null` | `null` | 兼容默认 `v-model`，与 `src` 双向同步 |
| ratio | `string` | `'1:1'` | 当前宽高比预设键名（支持 `v-model:ratio`，内置 `1:1` / `4:3` / `16:9` / `free`） |
| ratioOptions | `CropperRatioOption[] \| null` | `null` | 自定义比例选项列表（项结构 `{ key, label, value }`，`value <= 0` 为自由比例） |
| circleGuide | `boolean` | `false` | 是否启用圆形头像参考框（支持 `v-model:circle-guide`，开启时自动锁至 `1:1`） |
| showCircleToggle | `boolean` | `true` | 是否显示圆形参考切换按钮 |
| height | `number` | `280` | 裁切舞台高度（px） |
| showRatios | `boolean` | `true` | 是否显示顶部比例预设切换栏 |
| allowChoose | `boolean` | `true` | 是否允许内部一键从相册或相机选图换图 |
| quality | `number` | `1` | 导出图片质量（`0`–`1`） |
| maxScale | `number` | `3` | 图片最大缩放倍率 |
| hideRotate | `boolean` | `false` | 是否隐藏 90° 旋转按钮 |
| hideFlip | `boolean` | `false` | 是否隐藏镜像翻转按钮 |
| resizable | `boolean` | `true` | 是否允许拖拽四角手柄调整裁剪框尺寸 |
| emptyText | `string` | `'点击选择待裁切图片'` | 空态占位提示文案（未自定义时自动随当前语言本地化） |
| haptic | `boolean` | `true` | 切换比例、旋转、翻转与导出时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:src | `(src: string)` | 内部选图或调用 `setSource` 后同步图片地址 |
| update:modelValue | `(src: string)` | 兼容 `v-model`，图片地址变化时同步 |
| update:ratio | `(ratio: string)` | 切换比例预设或开启圆形参考自动切至 `'1:1'` 时触发 |
| update:circleGuide | `(enabled: boolean)` | 切换圆形参考或切至非 `1:1` 比例自动关闭圆形参考时触发 |
| choose | `(path: string)` | 通过内置选图按钮成功选取图片后触发，返回临时路径 |
| change | `(payload: { scale: number; flipX: boolean; flipY: boolean; rotation: number; cropWidth: number; cropHeight: number })` | 拖动、缩放、旋转、翻转、调框或复位后触发 |
| confirm | `(payload: { src: string; width: number; height: number })` | 裁切导出成功后触发，返回导出结果与逻辑裁切宽高 |
| cancel | — | 点击工具栏取消按钮时触发 |
| error | `(message: string)` | 选图失败、图片加载解码失败或画布导出失败时触发 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `setSource(src: string): void` | 以编程方式设置待裁切图片地址，并同步更新 `src` 与 `modelValue` |
| `chooseImage(): void` | 调起相册或相机选取单张图片（仅 `allowChoose` 为 `true` 时生效） |
| `confirm(): void` | 触发 Canvas 2D 裁切导出，完成后通过 `confirm` 或 `error` 事件回调 |
| `reset(): void` | 复位图片缩放、平移、旋转、翻转与裁切框至初始状态 |
| `rotate(): void` | 将当前图片顺时针旋转 90° |
