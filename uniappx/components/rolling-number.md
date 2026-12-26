---
title: Rolling Number 翻滚数字
demo: pages/demo/display/rolling-number
---

# Rolling Number 翻滚数字

`ms-rolling-number` 以滚动动画显示数值，`value` 变化时从当前值过渡到目标值。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础滚动 -->
  <ms-rolling-number :value="decimalVal" />
  <!-- 千分位、语义色与尺寸 -->
  <ms-rolling-number :value="moneyVal" grouping prefix="¥" :decimals="2" size="lg" tone="primary" />
  <ms-rolling-number :value="suffixVal" suffix="%" :decimals="1" size="md" tone="success" />
  <ms-rolling-number :value="-128.4" prefix="¥" :decimals="1" size="sm" tone="danger" />
  <!-- 手动控制与关闭动画 -->
  <ms-rolling-number
    ref="ctrlRef"
    :value="ctrlTarget"
    :start="0"
    :duration="1600"
    grouping
    size="md"
    tone="primary"
    @complete="onCtrlComplete"
  />
  <ms-rolling-number :value="staticVal" :animated="false" :decimals="0" size="sm" />
  <!-- 逐位滚筒模式 -->
  <ms-rolling-number
    mode="roll"
    :value="rollVal"
    :start="88"
    :duration="650"
    grouping
    prefix="¥"
    size="md"
    tone="primary"
  />
</template>

<script setup lang="ts">
const ctrlTarget = ref(9860)

const decimalVal = ref(2023.2)

const moneyVal = ref(12880.5)

const rollVal = ref(99)

const staticVal = ref(100)

const suffixVal = ref(68.5)

function onCtrlComplete() : void {
  console.log('onCtrlComplete')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `number` | `0` | 目标数值 |
| start | `number` | `0` | 初始显示的数值，挂载后从它滚动到 `value` |
| duration | `number` | `400` | 动画时长（ms） |
| decimals | `number` | `-1` | 小数位数，`-1` 时按 `value` 的小数位数 |
| grouping | `boolean` | `false` | 是否显示千分位分隔符 |
| prefix | `string` | `''` | 前缀文字 |
| suffix | `string` | `''` | 后缀文字 |
| animated | `boolean` | `true` | 是否使用动画，`false` 时直接显示新值 |
| size | `'md' \| 'lg'` | `'md'` | 尺寸 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| start | — | 动画开始时触发 |
| complete | — | 数值到达目标值时触发，不使用动画时也会触发 |
| change | `value: number` | 显示的数值每次更新时触发，`value` 是当前显示的数值 |
