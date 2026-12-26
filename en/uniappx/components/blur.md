---
title: Blur
demo: pages/demo/media/blur
---

# Blur

`ms-blur` is a frosted overlay with a translucent tint in light and dark strengths. It is meant for functional masks on sheets, toolbars and image captions, not for decorative glassmorphism.

This is an optional plugin. Install `uni_modules/ms-blur` separately; it does not depend on `ms-ui` and works on its own.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认自适应磨砂 -->
  <ms-blur>
    <text>默认磨砂</text>
    <text>自动跟随当前明暗主题</text>
  </ms-blur>
  <!-- 液态玻璃材质（iOS 26 原生） -->
  <ms-blur
    glass
    :glass-style="glassStyle"
    :interactive="glassInteractive"
    :tint-color="glassTint"
    :radius="12"
    :padding="12"
    pressable
    @click="onGlassTap"
  >
    <text :class="glassStyle == 'clear' ? 'demo-blur-title demo-blur-title--clear' : 'demo-blur-title'">
      {{ glassStyle == 'clear' ? '通透液态玻璃' : '常规液态玻璃' }}{{ glassInteractive ? ' · 可交互光泽' : '' }}
    </text>
    <text :class="glassStyle == 'clear' ? 'demo-blur-note demo-blur-note--clear' : 'demo-blur-note'">
      {{ glassTint.length > 0 ? '已叠加品牌着色，iOS 26 自动呈现原生折光' : '无着色纯玻璃，随背景实时折射' }}
    </text>
  </ms-blur>
  <!-- 浅色与深色 -->
  <ms-blur :blur="blur" pressable @click="onBlurTap">
    <text>默认自适应磨砂 · {{ blur }}px</text>
    <text>自动跟随明暗主题，支持点击反馈</text>
  </ms-blur>
  <ms-blur :blur="blur" tint="dark" :radius="12" :opacity="0.7">
    <text>深色底衬</text>
    <text>用于图片上的说明条</text>
  </ms-blur>
  <!-- 强度与透明度 -->
  <ms-blur :blur="4" tint="light" :opacity="0.72" :radius="0" :padding="8">
    <text>浅色固定底 · 直角</text>
  </ms-blur>
  <ms-blur :blur="28" tint="dark" :opacity="0.75" :radius="20" :padding="10">
    <text>强模糊 28 · 大圆角 20</text>
  </ms-blur>
</template>

<script setup lang="ts">
const glassTintIdx = ref(0)

const blur = ref(12)

const glassInteractive = ref(true)

const glassStyle = ref<'regular' | 'clear'>('regular')

const glassTint = computed((): string => {
  if (glassTintIdx.value == 1) return 'rgba(0, 122, 255, 0.22)'
  if (glassTintIdx.value == 2) return 'rgba(52, 199, 89, 0.22)'
  return ''
})

function onGlassTap() : void {
  console.log('onGlassTap')
}

function onBlurTap() : void {
  console.log('onBlurTap')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| blur | `number` | `12` | Blur radius (px); takes effect on Web and mini programs |
| tint | `string` | `'light'` | Tint: light / dark |
| opacity | `number` | `0.85` | Tint opacity, from 0 to 1 |
| radius | `number` | `0` | Border radius (px) |
| padding | `number` | `12` | Padding (px) |

## Slots

| Slot | Description |
| --- | --- |
| default | Content placed on the overlay |
