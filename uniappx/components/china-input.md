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

## 使用要点

- 手机号自动清洗 `+86` 前缀并在失焦时 3-4-4 分段展示，绑定值保持纯数字。
- 身份证内置公历日期与 GB 11643-1999 校验码校验，点击懒挂载安全键盘。
- 车牌模式支持 7 位燃油与 8 位新能源绿牌槽位显示，并自动弹出车牌键盘。

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定的原始清洗值（不含空格，支持 `v-model`） |
| mode | `'phone' \| 'idcard' \| 'plate'` | `'phone'` | 输入模式：`phone` 手机号、`idcard` 18 位身份证、`plate` 车牌号 |
| type | `'' \| 'phone' \| 'idcard' \| 'plate'` | `''` | `mode` 兼容别名，非空时优先级高于 `mode`（贴合 `<input type>` 习惯） |
| label | `string` | `''` | 顶部字段标签（留空时按模式自动本地化） |
| required | `boolean` | `false` | 是否必填（在标签前显示红色星号 `*`） |
| placeholder | `string` | `''` | 占位提示文案（留空时按模式自动本地化） |
| maskable | `boolean` | `true` | 是否显示隐私脱敏开关（`phone >= 7` 位或 `idcard >= 14` 位生效，车牌不启用） |
| clearable | `boolean` | `true` | 有值且未禁用时是否在顶栏显示一键清空按钮 |
| validateTrigger | `'blur' \| 'change'` | `'blur'` | 校验报错时机：`blur` 失焦或满位后报红、`change` 输入时实时报红 |
| error | `boolean` | `false` | 外部强制进入错误态 |
| errorMessage | `string` | `''` | 外部自定义错误提示（非空时优先展示并强制进入错误态） |
| openTypeGetPhone | `boolean` | `false` | 微信小程序 `phone` 模式是否显示原生一键获取手机号按钮 |
| getPhoneText | `string` | `'快捷填入'` | 一键获取手机号按钮文案（默认文案自动本地化） |
| disabled | `boolean` | `false` | 是否禁用（会继承外层 `<ms-form>` 禁用或只读态） |
| adjustPosition | `boolean` | `true` | 手机号模式软键盘弹起时是否自动上推页面 |
| cursorSpacing | `number` | `16` | 手机号模式光标与键盘的距离（px） |
| haptic | `boolean` | `true` | 唤起专用键盘、切换脱敏或清空时是否触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义类名 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 清洗后的原始值变化时触发，配合 `v-model` 使用 |
| change | `(value: string)` | 输入值变化时触发，返回清洗后的原始值（不含空格与分隔符） |
| valid | `(isValid: boolean)` | 值变化后同步触发，返回当前格式与国标校验是否通过 |
| focus | — | 手机号输入框聚焦或唤起身份证/车牌专用键盘时触发 |
| blur | — | 手机号输入框失焦或关闭身份证/车牌专用键盘时触发 |
| clear | — | 点击清空按钮或调用 `clear()` 时触发 |
| getphonenumber | `(event: any)` | 微信小程序点击原生一键获取手机号按钮时透传回调 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| action | 位于顶栏右侧（脱敏开关与清空按钮之后）的自定义操作区 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 说明 |
| --- | --- |
| `isValid(): boolean` | 返回当前值是否通过对应模式的格式与国标校验 |
| `openKeyboard()` | 在 `idcard` 或 `plate` 模式下手动懒挂载并弹出专用安全键盘（同步取消脱敏并派发 `focus`） |
| `clear()` | 清空输入值、复位脱敏与已触碰态，并依次派发 `update:modelValue('')`、`change('')`、`valid(false)` 与 `clear` |
