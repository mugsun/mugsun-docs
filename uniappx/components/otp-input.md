---
title: OTP Input 分格验证码
demo: pages/demo/form/otp-input
---

# OTP Input 分格验证码

分格短信与安全码输入框，支持粘贴填充、密文掩码与错误态。

## 基础用法

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 默认态 -->
  <ms-otp-input />
  <!-- 受控输入与状态切换 -->
  <ms-otp-input
    ref="otpRef"
    v-model="code"
    :length="6"
    :mask="masked"
    :mask-delay="masked ? 400 : 0"
    :error="hasError"
    error-text="验证码有误，请核对后重新输入"
    :variant="variant"
    @change="onCodeChange"
    @complete="onComplete"
  />
  <!-- 尺寸阶梯、胶囊、下划线与禁用态 -->
  <ms-otp-input v-model="pillCode" :length="4" size="sm" variant="pill" />
  <ms-otp-input v-model="lineCode" :length="4" size="md" variant="underline" />
  <ms-otp-input model-value="79" :length="4" size="lg" variant="filled" readonly active-cursor />
</template>

<script setup lang="ts">
type Variant = 'box' | 'filled' | 'underline' | 'pill'

const otpRef = ref<any>(null)
const code = ref('')
const hasError = ref(false)
const lineCode = ref('5190')
const masked = ref(false)
const pillCode = ref('8042')
const variant = ref<Variant>('box')

function onCodeChange(val: string): void {
  console.log('onCodeChange', val)
}

function onComplete(val: string): void {
  console.log('onComplete', val)
}
</script>
```
<!-- demo-snippets:end -->

## 使用要点

- Web 端自动开启 `autocomplete="one-time-code"`，支持短信填充与带空格粘贴。
- 配合自定义密码键盘时，可设 `readonly` 与 `active-cursor` 保留高亮光标。
- 置入 `<ms-form>` 内会自动继承表单的禁用、只读与校验错误状态。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string \| null` | `null` | 绑定值（支持 `v-model`） |
| value | `string` | `''` | 兼容旧 `:value` 绑定（`modelValue` 优先） |
| length | `number` | `6` | 输入格位数（常用 `4` 或 `6`，内部自动钳位至 `1`–`12`） |
| variant | `'box' \| 'underline' \| 'filled' \| 'pill'` | `'box'` | 外观形态 |
| shape | `'' \| 'square' \| 'round' \| 'underline'` | `''` | 形态兼容别名（分别映射 `box` / `pill` / `underline`，非空时优先于 `variant`） |
| size | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸档位（格高 `40px` / `48px` / `54px`，缺省跟随全局配置） |
| gutter | `number` | `8` | 格间距（px），首尾格与容器边缘严格对齐 |
| numeric | `boolean` | `true` | 仅允许数字输入；设为 `false` 时允许字母数字并自动剔除空白 |
| mask | `boolean` | `false` | 是否以密文圆点掩码展示（如支付密码场景） |
| maskDelay | `number` | `0` | 密文延迟时长（ms）；`> 0` 时末位先明文瞬显再转为圆点 |
| error | `boolean` | `false` | 是否显示错误红框；由 `false` 切为 `true` 时触发抖动动效 |
| errorText | `string` | `''` | 错误态下方展示的提示文案 |
| autoFocus | `boolean` | `false` | 挂载时是否自动聚焦唤起键盘 |
| readonly | `boolean` | `false` | 只读态（不渲染原生 `<input>`，适合配合外部自定义键盘） |
| activeCursor | `boolean` | `false` | `readonly` 为 `true` 时是否显式展示聚焦高亮与闪烁光标 |
| adjustPosition | `boolean` | `true` | 键盘弹起时是否自动上推页面 |
| cursorSpacing | `number` | `24` | 聚焦时输入框与键盘的间距（px） |
| holdKeyboard | `boolean` | `false` | 聚焦时点击页面其他区域是否保持键盘不收起 |
| disabled | `boolean` | `false` | 禁用态（同时继承父级表单禁用状态） |
| haptic | `boolean` | `true` | 逐位输入、满位完成与错误态时是否触发轻中触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 规范化后的输入值变化时触发（`v-model`） |
| update:value | `(value: string)` | 兼容 `v-model:value`，值变化时同步触发 |
| change | `(value: string)` | 用户输入或调用 `clear()` 导致值变化时触发 |
| complete | `(value: string)` | 输入位数填满 `length` 时触发，参数为完整验证码 |
| focus | — | 输入框获得焦点时触发 |
| blur | — | 输入框失去焦点时触发 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `focus(): void` | 聚焦并唤起系统键盘（禁用或只读态下无效） |
| `blur(): void` | 失焦并收起系统键盘 |
| `clear(): void` | 清空输入值并同步派发 `update:modelValue`、`update:value` 与 `change` |
