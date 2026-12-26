---
title: Money 金额
demo: pages/demo/display/money
---

# Money 金额

`ms-money` 用于显示金额，可以设置小数位数、千分位和货币符号，还可以显示中文大写金额。颜色用 `tone` 设置。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认与格式 -->
  <ms-money :value="1568.39" />
  <ms-money :value="15568.39" thousand size="lg" />
  <ms-money :value="1568" symbol="$" />
  <!-- 语义色与尺寸 -->
  <ms-money :value="1288.5" thousand tone="success" size="lg" />
  <ms-money :value="-86.2" thousand tone="danger" size="md" />
  <ms-money :value="9.9" size="sm" tone="primary" />
  <!-- 中文大写与动态切换 -->
  <ms-money :value="moneyValue" thousand :digit="4" size="lg" tone="primary" />
  <ms-money :value="moneyValue" :digit="4" show-cn />
  <!-- 隐私脱敏、原价划线与进位 -->
  <ms-money :value="68420.5" thousand :mask="masked" size="lg" tone="primary" />
  <ms-money value="9999999999999999" show-cn />
  <ms-money :value="199" size="lg" tone="danger" />
</template>

<script setup lang="ts">
const masked = ref(false)

const moneyValue = ref(1568.3984)
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `number` | `0` | 金额 |
| digit | `number` | `2` | 小数位数，多出的位数直接截断，不四舍五入 |
| thousand | `boolean` | `false` | 是否千分位分隔 |
| thousandLen | `number` | `3` | 千分位分组长度 |
| thousandUnit | `string` | `','` | 千分位分隔符 |
| symbol | `string` | `'¥'` | 货币符号 |
| symbolPosition | `'left' \| 'right'` | `'left'` | 符号位置：left / right |
| showCn | `boolean` | `false` | 是否显示中文大写金额 |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| tone | `'default' \| 'primary' \| 'success' \| 'danger'` | `'default'` | 颜色：default / primary / success / danger |
