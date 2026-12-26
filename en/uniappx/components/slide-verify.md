---
title: Slide Verify
demo: pages/demo/form/slide-verify
---

# Slide Verify

`ms-slide-verify` is a slide verification control. Drag the handle to the end or into the dashed target box to pass.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础与自定义文案 -->
  <ms-slide-verify
    ref="defaultRef"
    @success="onDefaultSuccess"
    @fail="onDefaultFail"
  />
  <ms-slide-verify
    tips="按住向右滑到底"
    success-tips="校验通过"
    :tolerance="20"
    @success="onTipsSuccess"
  />
  <!-- 目标位验证 -->
  <ms-slide-verify
    ref="targetRef"
    :show-target="true"
    :target-percent="targetPercent"
    @success="onTargetSuccess"
    @fail="onTargetFail"
  />
  <!-- 失败态反馈与自动/手动复位 -->
  <ms-slide-verify
    ref="autoFailRef"
    fail-tips="未滑到终点，请重试"
    :reset-auto="true"
    :reset-delay="1200"
    @fail="onAutoFail"
    @reset="onAutoReset"
    @success="onAutoSuccess"
  />
  <ms-slide-verify
    ref="holdFailRef"
    fail-tips="校验未通过，点击下方复位"
    :reset-auto="false"
    @fail="onHoldFail"
    @success="onHoldSuccess"
  />
</template>

<script setup lang="ts">
const targetPercent = ref(55)

function onDefaultSuccess() : void {
  console.log('onDefaultSuccess')
}

function onDefaultFail() : void {
  console.log('onDefaultFail')
}

function onTipsSuccess() : void {
  console.log('onTipsSuccess')
}

function onTargetSuccess() : void {
  console.log('onTargetSuccess')
}

function onTargetFail() : void {
  console.log('onTargetFail')
}

function onAutoFail() : void {
  console.log('onAutoFail')
}

function onAutoReset() : void {
  console.log('onAutoReset')
}

function onAutoSuccess() : void {
  console.log('onAutoSuccess')
}

function onHoldFail() : void {
  console.log('onHoldFail')
}

function onHoldSuccess() : void {
  console.log('onHoldSuccess')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| tips | `string` | `'拖动滑块完成验证'` | Hint text; the default is Chinese for "Drag the slider to verify" |
| successTips | `string` | `'验证成功'` | Text shown after success; the default is Chinese for "Verified" |
| showTarget | `boolean` | `false` | Whether to show the dashed target box; without it the handle must reach the far right |
| targetPercent | `number` | `100` | Position of the target box, from 0 to 100 |
| tolerance | `number` | `8` | Allowed distance between the handle and the target on release (px) |
| disabled | `boolean` | `false` | Whether disabled |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| start | — | Fires when dragging starts |
| success | — | Fires when verification passes |
| fail | — | Fires when verification fails; the handle returns to the start |
| complete | `ok: boolean` | Fires on release; `ok` tells whether it passed |
| reset | — | Fires after `reset()` is called |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `reset()` | Restores the initial, unverified state |
