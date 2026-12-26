---
title: Input 输入
demo: pages/demo/form/input
---

# Input 输入

单行文本输入框，支持图标、密码切换、字数统计、校验状态与命令式焦点控制。

## 基础用法

通过 `v-model` 绑定输入值，支持 `text`、`number`、`digit`、`password` 类型。

```vue
<template>
  <ms-input v-model="text" placeholder="请输入内容" clearable />
  <ms-input v-model="phone" label="手机号" type="number" placeholder="请输入手机号" clearable />
  <ms-input v-model="password" label="密码" type="password" placeholder="请输入密码" />
</template>

<script setup lang="ts">
const text = ref('')
const phone = ref('')
const password = ref('')
</script>
```

## 图标与对齐

传入 `prefix-icon`、`suffix-icon` 或通过 `#prefix` / `#suffix` 插槽自定义前后缀。

```vue
<template>
  <ms-input v-model="keyword" prefix-icon="search" placeholder="带前缀图标" clearable />
  <ms-input v-model="amount" label="金额" align="right" type="digit" placeholder="0.00">
    <template #suffix>
      <text>元</text>
    </template>
  </ms-input>
</template>

<script setup lang="ts">
const keyword = ref('')
const amount = ref('')
</script>
```

## 字数统计与状态

设置 `maxlength` 与 `show-count` 显示字数，通过 `status` 和 `tips` 提示校验状态。

```vue
<template>
  <ms-input v-model="bio" placeholder="最多 20 字" :maxlength="20" show-count tips="支持字数统计" />
  <ms-input v-model="email" status="error" tips="请输入正确的邮箱格式" />
  <ms-input model-value="禁用不可编辑" disabled />
</template>

<script setup lang="ts">
const bio = ref('')
const email = ref('')
</script>
```

## 焦点与回车键

支持 `focus`、`confirm-type` 及通过组件 `ref` 调用 `focus()` / `blur()` / `clear()`。

```vue
<template>
  <ms-input
    ref="inputRef"
    v-model="value"
    placeholder="请输入关键词"
    confirm-type="search"
    clearable
    @confirm="onConfirm"
  />
  <ms-button size="sm" @click="inputRef?.focus()">聚焦</ms-button>
  <ms-button size="sm" theme="default" @click="inputRef?.clear()">清空</ms-button>
</template>

<script setup lang="ts">
const value = ref('')
const inputRef = ref<MsInputComponentPublicInstance | null>(null)

function onConfirm(val: string): void {
  uni.showToast({ title: val, icon: 'none' })
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `string` | `''` | 绑定值（支持 `v-model`） |
| label | `string` | `''` | 左侧标签文字 |
| placeholder | `string` | `''` | 占位提示文字 |
| type | `'text' \| 'number' \| 'digit' \| 'password'` | `'text'` | 输入框类型 |
| align | `'left' \| 'center' \| 'right'` | `'left'` | 内容对齐方式 |
| status | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | 校验状态 |
| tips | `string` | `''` | 底部提示文字 |
| prefixIcon | `string` | `''` | 前缀图标名 |
| suffixIcon | `string` | `''` | 后缀图标名 |
| clearable | `boolean` | `false` | 是否显示清空按钮 |
| disabled | `boolean` | `false` | 是否禁用 |
| readonly | `boolean` | `false` | 是否只读 |
| maxlength | `number` | `-1` | 最大长度，`-1` 不限 |
| showCount | `boolean` | `false` | 显示字数统计（需 `maxlength >= 0`） |
| bordered | `boolean` | `true` | 是否显示外框 |
| focus | `boolean` | `false` | 是否聚焦（边沿触发） |
| confirmType | `'send' \| 'search' \| 'next' \| 'go' \| 'done'` | `'done'` | 键盘右下角按钮文字（仅 `type="text"`） |
| cursorSpacing | `number` | `0` | 光标与键盘距离（px） |
| adjustPosition | `boolean` | `true` | 键盘弹起时是否上推页面（Web 端无效） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 输入值变化 |
| input | `(value: string)` | 输入时触发 |
| focus | `(event: UniInputFocusEvent)` | 获得焦点时触发 |
| blur | `(event: UniInputBlurEvent)` | 失去焦点时触发 |
| clear | — | 点击清空按钮时触发 |
| confirm | `(value: string)` | 点击键盘确认键时触发 |
| keyboardheightchange | `(event: UniInputKeyboardHeightChangeEvent)` | 键盘高度变化时触发 |

## 方法

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| focus | `() => void` | 使输入框聚焦（禁用或只读时忽略） |
| blur | `() => void` | 使输入框失焦 |
| clear | `() => void` | 清空输入值并触发 `clear` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| label | 自定义左侧标签 |
| prefix | 自定义前缀区域 |
| suffix | 自定义后缀区域 |
| tips | 自定义底部提示区域 |
