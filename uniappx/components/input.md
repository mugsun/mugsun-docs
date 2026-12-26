---
title: Input 输入
demo: pages/demo/form/input
---

# Input 输入

单行文本输入框，支持六种输入类型、描边与轻填充风格、失焦自动去空格、密文显隐与命令式焦点控制。

## 基础用法与输入类型

通过 `v-model` 双向绑定，支持 `text`、`number`、`digit`、`password`、`tel`、`idcard` 六种输入类型。

```vue
<template>
  <ms-input v-model="text" placeholder="请输入内容" clearable trim />
  <ms-input v-model="phone" label="手机号" type="tel" placeholder="请输入手机号" clearable />
  <ms-input v-model="password" label="密码" type="password" placeholder="请输入密码" />
  <ms-input v-model="search" variant="filled" prefix-icon="search-line" placeholder="轻填充样式" clearable />
</template>

<script setup lang="ts">
const text = ref('')
const phone = ref('')
const password = ref('')
const search = ref('')
</script>
```

## 前后缀、对齐与清空时机

传 `prefix-icon`、`suffix-icon` 或插槽；`clear-trigger` 默认聚焦显示清空钮。

```vue
<template>
  <ms-input
    v-model="amount"
    label="金额"
    align="right"
    type="digit"
    inputmode="decimal"
    placeholder="0.00"
    clearable
    clear-trigger="always"
  >
    <template #suffix>
      <text>元</text>
    </template>
  </ms-input>
</template>

<script setup lang="ts">
const amount = ref('')
</script>
```

## 字数统计、状态与命令式聚焦

配置 `maxlength` 与 `show-count` 计数，用 `status` / `tips` 提示状态，借 `ref` 聚焦。

```vue
<template>
  <ms-input v-model="bio" placeholder="最多 20 字" :maxlength="20" show-count tips="支持字数统计" />
  <ms-input v-model="email" status="error" tips="请输入正确的邮箱格式" />
  <ms-input
    ref="inputRef"
    v-model="keyword"
    placeholder="请输入关键词"
    confirm-type="search"
    clearable
    @confirm="onConfirm"
  />
  <ms-button size="sm" @click="inputRef?.focus()">聚焦</ms-button>
  <ms-button size="sm" theme="default" @click="inputRef?.clear()">清空</ms-button>
</template>

<script setup lang="ts">
const bio = ref('')
const email = ref('')
const keyword = ref('')
const inputRef = ref<MsInputComponentPublicInstance | null>(null)

function onConfirm(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}
</script>
```

::: details 跨端提示与避坑
- iOS 26 蒸汽原生密文框失焦时不绘制预填圆点，组件已内置无感兜底掩码层，聚焦或切明文瞬间切回原生。
- `clear-trigger="focus"` 为默认值，避免满屏清空图标干扰；点击清空后会自动保持聚焦方便继续录入。
- `trim` 仅在失焦时去除首尾空白并补发校验，输入过程中不会吞掉空格。
- `cursor-spacing` 默认 `16` px 避免贴键盘；`adjust-position` 在 Web 端无效。
- 置于卡片 `ms-form-item` 内自动去外框，并继承表单 `disabled` 与 `readonly`。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（支持 `v-model`） |
| label | `string` | `''` | 左侧标签文字 |
| placeholder | `string` | `''` | 占位提示文字 |
| type | `'text' \| 'number' \| 'digit' \| 'password' \| 'tel' \| 'idcard'` | `'text'` | 输入框类型 |
| password | `boolean` | `false` | 是否密文输入（与 `type="password"` 等价） |
| variant | `'outline' \| 'filled'` | `'outline'` | 外观风格：描边白底或轻填充 |
| align | `'left' \| 'center' \| 'right'` | `'left'` | 内容对齐方式 |
| status | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | 校验状态（未指定时继承外层 `ms-form-item`） |
| tips | `string` | `''` | 底部提示文案 |
| prefixIcon | `string` | `''` | 前缀图标名 |
| suffixIcon | `string` | `''` | 后缀图标名（无清空钮与密码眼时显示） |
| clearable | `boolean` | `false` | 是否启用清空按钮 |
| clearTrigger | `'focus' \| 'always'` | `'focus'` | 清空按钮显示时机：聚焦显示或有值常驻 |
| disabled | `boolean` | `false` | 是否禁用 |
| readonly | `boolean` | `false` | 是否只读（渲染静态文本，不唤起软键盘） |
| maxlength | `number` | `-1` | 最大长度，`-1` 不限 |
| showCount | `boolean` | `false` | 显示字数统计（需 `maxlength >= 0`） |
| bordered | `boolean` | `true` | 是否显示外框 |
| focus | `boolean` | `false` | 是否聚焦（边沿触发） |
| confirmType | `'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'done'` | 软键盘右下角按钮（`type="text"` 或密码生效） |
| inputmode | `'none' \| 'text' \| 'decimal' \| 'numeric' \| 'tel' \| 'search' \| 'email' \| 'url' \| ''` | `''` | 虚拟键盘模式提示 |
| cursorSpacing | `number` | `16` | 光标与键盘的距离（px） |
| adjustPosition | `boolean` | `true` | 键盘弹起时是否上推页面（Web 端无效） |
| confirmHold | `boolean` | `false` | 点击键盘确认键时是否保持键盘不收起 |
| holdKeyboard | `boolean` | `false` | 聚焦时点击页面或滚动是否不收起键盘 |
| cursor | `number` | `-1` | 聚焦时的初始光标位置（`< 0` 不指定） |
| selectionStart / selectionEnd | `number` | `-1` | 聚焦时选中区间起止位置 |
| cursorColor | `string` | `''` | 原生光标颜色（留空使用平台默认色） |
| trim | `boolean` | `false` | 失焦时自动去除首尾空白 |
| haptic | `boolean` | `true` | 清空与密码显隐时触发轻触觉反馈 |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 输入值变化时触发 |
| input | `(value: string)` | 每次键入时触发 |
| focus | `(event: UniInputFocusEvent)` | 获得焦点时触发 |
| blur | `(event: UniInputBlurEvent)` | 失去焦点时触发 |
| clear | — | 点击清空按钮时触发 |
| confirm | `(value: string)` | 点击软键盘确认键时触发 |
| click | — | 点击输入框区域时触发（禁用时不触发） |
| click-prefix | — | 点击前缀图标时触发 |
| click-suffix | — | 点击后缀图标时触发 |
| keyboardheightchange | `(event: UniInputKeyboardHeightChangeEvent)` | 软键盘高度变化时触发 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| focus | `() => void` | 使输入框聚焦（禁用或只读时忽略） |
| blur | `() => void` | 使输入框失焦并收起原生键盘 |
| clear | `() => void` | 清空值、触发 `clear` 并保持焦点 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| label | 自定义左侧标签区域 |
| prefix | 自定义前缀区域 |
| suffix | 自定义后缀区域 |
| tips | 自定义底部提示区域 |
