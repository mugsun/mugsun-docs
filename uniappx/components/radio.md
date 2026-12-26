---
title: Radio 单选
demo: pages/demo/form/radio
---

# Radio 单选

在一组互斥选项中进行单项选择，常与 `ms-radio-group` 配合使用。

## 基础用法

在 `ms-radio-group` 上使用 `v-model` 绑定当前选中值。

```vue
<template>
  <ms-radio-group v-model="selected">
    <ms-radio value="a" label="选项一" block />
    <ms-radio value="b" label="选项二" content="附带补充说明文案" block />
    <ms-radio value="c" label="选项三" block />
  </ms-radio-group>
</template>

<script setup lang="ts">
const selected = ref('a')
</script>
```

## 横向与可取消

开启 `horizontal` 横向排布，`allow-uncheck` 允许再次点击取消选中。

```vue
<template>
  <ms-radio-group v-model="pay" horizontal allow-uncheck>
    <ms-radio value="wechat" label="微信" />
    <ms-radio value="alipay" label="支付宝" />
    <ms-radio value="card" label="银行卡" />
  </ms-radio-group>
</template>

<script setup lang="ts">
const pay = ref('wechat')
</script>
```

## 图标样式与右侧勾选

通过 `icon` 切换 `circle`、`dot`、`line`，`placement="right"` 将图标放至右侧。

```vue
<template>
  <ms-radio-group v-model="style">
    <ms-radio value="circle" label="圆形勾选" icon="circle" placement="right" block />
    <ms-radio value="dot" label="圆点样式" icon="dot" placement="right" block />
    <ms-radio value="line" label="线条勾选" icon="line" placement="right" block />
  </ms-radio-group>
</template>

<script setup lang="ts">
const style = ref('circle')
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `boolean` | `false` | 单独使用时的选中状态（支持 `v-model`） |
| value | `string` | `''` | 在 `ms-radio-group` 中的选项值 |
| label | `string` | `''` | 主标签文案 |
| content | `string` | `''` | 次要说明文案 |
| contentDisabled | `boolean` | `false` | 点击文案区不触发切换，仅点击图标有效 |
| disabled | `boolean` | `false` | 是否禁用 |
| icon | `'circle' \| 'dot' \| 'line'` | `'circle'` | 勾选图标样式 |
| placement | `'left' \| 'right'` | `'left'` | 图标相对文案位置 |
| block | `boolean` | `false` | 是否通栏显示 |
| allowUncheck | `boolean` | `false` | 再次点击已选项是否取消选中 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | 单独使用时的状态变化 |
| change | `(value: boolean)` | 切换选中状态时触发 |
