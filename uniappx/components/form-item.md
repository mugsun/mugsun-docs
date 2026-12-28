---
title: Form Item 表单项
demo: pages/demo/form/form
---

# Form Item 表单项

`ms-form-item` 是表单项，放在 [`ms-form`](./form) 里使用，由标签、内容、帮助文字和错误提示组成。

内容区可放输入控件，也可配 `placeholder`、`text` 和 `arrow` 当点选行。放进 [`ms-cell-group`](./cell-group) 自动留边距去尾线。

把当前值传给 `value` 就能参与校验，支持必填、内置规则和长度限制；正在报错时修改 `value` 会自动重校验。

## 基础用法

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

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| label | `string` | `''` | 标签文案 |
| name | `string` | `''` | 字段名 |
| value | `string` | `''` | 参与校验的当前值（由父页面传入表单数据） |
| required | `boolean` | `false` | 是否必填 |
| requiredMark | `boolean` | `true` | 必填时是否显示红色星号 |
| rule | `'none' \| 'phone' \| 'email' \| 'number'` | `'none'` | 内置校验：none / phone / email / number |
| min | `number` | `-1` | 最少字符数，`-1` 表示不限制 |
| max | `number` | `-1` | 最多字符数，`-1` 表示不限制 |
| message | `string` | `''` | 校验失败时显示的文案，留空使用默认文案 |
| help | `string` | `''` | 帮助文案 |
| arrow | `boolean` | `false` | 右侧是否显示箭头，带箭头的行按下有按压底色 |
| labelAlign | `'left' \| 'right' \| 'top' \| ''` | `''` | 标签对齐，留空时跟随 `ms-form` |
| labelWidth | `number` | `-1` | 标签宽度（px），`-1` 时跟随 `ms-form` |
| bordered | `boolean` | `true` | 是否显示底部分隔线 |
| text | `string` | `''` | 点选行显示的文字；不传时显示 `value`，适合值与展示名不同的场景 |
| placeholder | `string` | `''` | 点选行未选时的占位文字；传了它或 `text` 时组件自动绘制值与占位 |
| contentAlign | `'left' \| 'right'` | `'left'` | 内容对齐：`right` 适合让开关、步进器、评分贴着行尾 |
| action | `string` | `''` | 行尾文字按钮，如「获取验证码」；标签在上方时排在标签行右侧 |
| actionDisabled | `boolean` | `false` | 是否禁用行尾文字按钮，禁用时置灰且不触发 `action` |
| errorMessage | `string` | `''` | 外部传入的错误文案（如接口返回）；非空时判校验失败，置空后收起 |
| showErrorMessage | `boolean \| null` | `null` | 项级错误文案显示开关，`null` 跟随 `ms-form` |
| errorIcon | `boolean \| null` | `null` | 项级错误图标开关，`null` 跟随 `ms-form`（默认关闭） |
| errorAlign | `'auto' \| 'left' \| 'right' \| ''` | `''` | 错误文案对齐：`auto` / `left` / `right`，留空跟随 `ms-form` |
| fieldBox | `'' \| 'auto' \| 'show' \| 'hide'` | `''` | 控制内嵌输入框是否保留外框，留空跟随 `ms-form` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| validate | `message: string` | 该项校验结束后触发，`message` 是错误文案，空字符串表示通过 |
| click | — | 点击这一行时触发，整表禁用时不触发 |
| action | — | 点击行尾文字按钮时触发，不会同时触发 `click` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| default | 输入控件 |
