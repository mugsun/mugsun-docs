---
title: China Input 证件车牌输入
demo: pages/demo/kits/china-input
---

# China Input 证件车牌输入

大陆手机号、18 位身份证与新能源车牌输入框，内置国标校验与脱敏。

该组件位于可选扩展包 `uni_modules/ms-kits`（导入时自动安装 `ms-ui`）。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-china-input />
  <!-- 手机号 · 身份证 · 新能源车牌 -->
  <ms-china-input v-model="phone" mode="phone" required />
  <ms-china-input v-model="idcard" mode="idcard" />
  <ms-china-input v-model="plate" mode="plate" />
  <!-- 燃油车牌、校验失败与禁用态 -->
  <ms-china-input v-model="fuelPlate" mode="plate" />
  <ms-china-input v-model="badPhone" mode="phone" validate-trigger="change" />
  <ms-china-input v-model="disabledPhone" mode="phone" disabled />
</template>

<script setup lang="ts">
const badPhone = ref('13800')

const disabledPhone = ref('13600001111')

const fuelPlate = ref('京A88888')

const idcard = ref('11010519491231002X')

const phone = ref('13800138000')

const plate = ref('京AD12345')
</script>
```
<!-- demo-snippets:end -->

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | - | 绑定原始值（不含空格，支持 v-model） |
| mode | `'phone' \| 'idcard' \| 'plate'` | - | 输入模式：phone 手机号 / idcard 身份证 / plate 车牌号 |
| type | `'' \| 'phone' \| 'idcard' \| 'plate'` | - | mode 兼容别名：支持按 &lt;input type&gt; 习惯传入 phone / idcard / plate |
| label | `string` | - | 标签 |
| required | `boolean` | - | 是否必填（显示星号标记） |
| placeholder | `string` | - | 占位提示 |
| maskable | `boolean` | - | 是否启用隐私脱敏展示开关（phone >= 7 位 / idcard >= 14 位生效） |
| clearable | `boolean` | - | 是否显示一键清空按钮 |
| validateTrigger | `'blur' \| 'change'` | - | 校验报错时机：blur 失焦或满位后报红（默认）/ change 实时报红 |
| error | `boolean` | - | 外部强制错误态 |
| errorMessage | `string` | - | 外部自定义错误提示 |
| openTypeGetPhone | `boolean` | - | 微信小程序手机号模式是否提供原生一键获取手机号按钮 |
| getPhoneText | `string` | - | 一键获取手机号按钮文案 |
| disabled | `boolean` | - | 是否禁用 |
| adjustPosition | `boolean` | - | 键盘弹起时是否自动上推页面 |
| cursorSpacing | `number` | - | 光标与键盘的距离（px） |
| haptic | `boolean` | - | 轻触觉反馈 |
| customClass | `string` | - | 外部自定义类名 |

## 事件

| 事件 | 说明 |
| --- | --- |
| blur | 触发 `blur` 事件 |
| change | 触发 `change` 事件 |
| clear | 触发 `clear` 事件 |
| focus | 触发 `focus` 事件 |
| getphonenumber | 触发 `getphonenumber` 事件 |
| update:modelValue | 触发 `update:modelValue` 事件 |
| valid | 触发 `valid` 事件 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| action | 具名插槽 `#action` |

## 方法

| 方法 | 说明 |
| --- | --- |
| clear() | 实例方法 `clear` |
| isValid() | 实例方法 `isValid` |
| openKeyboard() | 实例方法 `openKeyboard` |
