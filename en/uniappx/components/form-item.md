---
title: Form Item
demo: pages/demo/form/form
---

# Form Item

`ms-form-item` is a form field used inside [`ms-form`](./form), made of a label, content, help text and an error message.

You can place input controls in the slot, or use `placeholder`, `text` and `arrow` as a picker row. Inside [`ms-cell-group`](./cell-group), side padding is added and the last divider is removed automatically.

Pass the current value through `value` to take part in validation, covering required fields, built-in rules and length limits. Changing `value` while an error is shown re-validates automatically.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础校验 -->
  <ms-form ref="formRef">
    <ms-cell-group theme="card">
      <ms-form-item label="姓名" name="name" :value="name" required>
        <ms-input v-model="name" placeholder="请输入姓名" clearable />
      </ms-form-item>
      <ms-form-item label="手机号" name="phone" :value="phone" required rule="phone">
        <ms-input v-model="phone" type="number" placeholder="请输入 11 位手机号" clearable />
      </ms-form-item>
      <ms-form-item label="邮箱" name="email" :value="email" rule="email">
        <ms-input v-model="email" placeholder="选填，自动校验" clearable />
      </ms-form-item>
      <ms-form-item label="接收通知" content-align="right" :bordered="false">
        <ms-switch v-model="notify" />
      </ms-form-item>
    </ms-cell-group>
  </ms-form>
  <!-- 顶部标签 -->
  <ms-form ref="topFormRef" label-align="top">
    <ms-form-item label="项目名称" name="projectName" :value="projectName" required>
      <ms-input v-model="projectName" placeholder="请输入项目名称" />
    </ms-form-item>
    <ms-form-item label="项目说明" name="projectDesc" :value="projectDesc" :bordered="false">
      <ms-textarea v-model="projectDesc" placeholder="请输入简介" />
    </ms-form-item>
  </ms-form>
  <!-- 行尾操作与禁用 -->
  <ms-form label-align="left">
    <ms-cell-group theme="card">
      <ms-form-item label="验证码" action="获取验证码" @action="onSendCode">
        <ms-input v-model="code" type="number" placeholder="请输入 6 位验证码" />
      </ms-form-item>
      <ms-form-item label="所在城市" :text="city" placeholder="请选择城市" arrow :bordered="false" @click="onPickCity" />
    </ms-cell-group>
  </ms-form>
  <ms-form disabled>
    <ms-cell-group theme="card">
      <ms-form-item label="只读账号">
        <ms-input model-value="mugsun@example.com" />
      </ms-form-item>
      <ms-form-item label="禁用备注" :bordered="false">
        <ms-textarea model-value="表单整体禁用时自动锁定输入框与文本域" height="sm" />
      </ms-form-item>
    </ms-cell-group>
  </ms-form>
</template>

<script setup lang="ts">
const city = ref<string>('')

const code = ref<string>('')

const email = ref<string>('')

const name = ref<string>('')

const notify = ref<boolean>(true)

const phone = ref<string>('')

const projectDesc = ref<string>('')

const projectName = ref<string>('')

function onSendCode() : void {
  console.log('onSendCode')
}

function onPickCity() : void {
  console.log('onPickCity')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| label | `string` | `''` | Label text |
| name | `string` | `''` | Field name |
| value | `string` | `''` | Value under validation (passed in by the parent page) |
| required | `boolean` | `false` | Whether required |
| requiredMark | `boolean` | `true` | Whether to show a red asterisk when required |
| rule | `'none' \| 'phone' \| 'email' \| 'number'` | `'none'` | Built-in validation: none / phone / email / number |
| min | `number` | `-1` | Minimum number of characters; `-1` for no limit |
| max | `number` | `-1` | Maximum number of characters; `-1` for no limit |
| message | `string` | `''` | Text shown when validation fails; empty uses the default text |
| help | `string` | `''` | Help text |
| arrow | `boolean` | `false` | Whether to show a right arrow; rows with an arrow show a pressed background |
| labelAlign | `'left' \| 'right' \| 'top' \| ''` | `''` | Label alignment; empty follows `ms-form` |
| labelWidth | `number` | `-1` | Label width (px); `-1` follows `ms-form` |
| bordered | `boolean` | `true` | Whether to show the bottom divider |
| text | `string` | `''` | Display text for picker rows; falls back to `value` when empty |
| placeholder | `string` | `''` | Placeholder text for picker rows; setting this or `text` renders the value automatically |
| contentAlign | `'left' \| 'right'` | `'left'` | Content alignment; use `right` to align switches, steppers or ratings to the trailing edge |
| action | `string` | `''` | Trailing text button label (such as sending a code); aligns right of the label when `labelAlign` is `top` |
| actionDisabled | `boolean` | `false` | Whether the trailing action button is disabled |
| errorMessage | `string` | `''` | External error message (for example from an API); non-empty marks the item invalid and clears when emptied |
| showErrorMessage | `boolean \| null` | `null` | Item-level error visibility override (`null` inherits from `ms-form`) |
| errorIcon | `boolean \| null` | `null` | Item-level error alert icon override (`null` inherits from `ms-form`, default `false`) |
| errorAlign | `'auto' \| 'left' \| 'right' \| ''` | `''` | Error copy alignment (`auto` / `left` / `right`; empty inherits from `ms-form`) |
| fieldBox | `'' \| 'auto' \| 'show' \| 'hide'` | `''` | Overrides input border visibility inside this item; empty follows `ms-form` |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| validate | `message: string` | Fires after this field is validated; `message` is the error text, and an empty string means it passed |
| click | — | Fires when the row is tapped; not fired when the form is disabled |
| action | — | Fires when the trailing action button is tapped without also firing `click` |

## Slots

| Slot | Description |
| --- | --- |
| default | The input control |
