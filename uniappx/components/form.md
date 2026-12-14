---
title: Form 表单
demo: pages/demo/form/form
---

# Form 表单

数据录入与校验容器，配合 `ms-form-item` 与 `ms-cell-group` 组成卡片式表单。

## 基础校验

持组件 `ref` 直接调用 `validate()` 同步获取校验结果，也支持 `clearValidate()` 与 `setFieldError()`。

```vue
<template>
  <ms-form ref="formRef">
    <ms-cell-group theme="card">
      <ms-form-item label="姓名" name="name" :value="name" required>
        <ms-input v-model="name" placeholder="请输入姓名" clearable />
      </ms-form-item>
      <ms-form-item label="手机号" name="phone" :value="phone" required rule="phone">
        <ms-input v-model="phone" type="number" placeholder="请输入手机号" clearable />
      </ms-form-item>
    </ms-cell-group>
  </ms-form>
  <ms-button @click="onSubmit">校验提交</ms-button>
</template>

<script setup lang="ts">
const formRef = ref<MsFormComponentPublicInstance | null>(null)
const name = ref('')
const phone = ref('')

function onSubmit(): void {
  const valid = formRef.value?.validate() ?? false
  uni.showToast({ title: valid ? '校验通过' : '请检查表单', icon: 'none' })
}
</script>
```

## 顶部标签

设置 `label-align="top"` 将标签置于输入框上方，自动保留输入框边框。

```vue
<template>
  <ms-form label-align="top">
    <ms-form-item label="项目名称" required>
      <ms-input v-model="projectName" placeholder="请输入项目名称" />
    </ms-form-item>
    <ms-form-item label="项目说明" :bordered="false">
      <ms-textarea v-model="projectDesc" placeholder="请输入简介" />
    </ms-form-item>
  </ms-form>
</template>

<script setup lang="ts">
const projectName = ref('')
const projectDesc = ref('')
</script>
```

## 行尾操作与整表禁用

`ms-form-item` 支持 `action` 行尾文字按钮、`arrow` 选择行以及整表 `disabled`。

```vue
<template>
  <ms-form label-align="left">
    <ms-cell-group theme="card">
      <ms-form-item label="验证码" action="获取验证码" @action="onSendCode">
        <ms-input v-model="code" type="number" placeholder="请输入验证码" />
      </ms-form-item>
      <ms-form-item label="所在城市" :text="city" placeholder="请选择" arrow @click="onPickCity" />
    </ms-cell-group>
  </ms-form>
</template>

<script setup lang="ts">
const code = ref('')
const city = ref('')

function onSendCode(): void {
  uni.showToast({ title: '已发送', icon: 'none' })
}

function onPickCity(): void {
  city.value = '杭州'
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| labelAlign | `'left' \| 'right' \| 'top'` | `'right'` | 子项标签对齐方式 |
| labelWidth | `number` | `81` | 标签列宽度（px） |
| colon | `boolean` | `false` | 标签后是否显示冒号 |
| showErrorMessage | `boolean` | `true` | 是否在表单项下方显示校验错误 |
| disabled | `boolean` | `false` | 是否禁用整表交互 |
| fieldBox | `'auto' \| 'show' \| 'hide'` | `'auto'` | 内部输入控件边框显示策略 |
| validateTick | `number` | `0` | 自增触发全量校验（兼容旧写法） |
| resetTick | `number` | `0` | 自增清空全部错误（兼容旧写法） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| validate | `(valid: boolean)` | 校验完成时触发 |
| submit | `(valid: boolean)` | 全部校验通过时触发 |
| error | `(message: string)` | 校验失败时触发，返回首条错误 |
| reset | `(done: boolean)` | 清空错误时触发 |

## 方法

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| validate | `() => boolean` | 同步执行全量校验并返回是否通过 |
| clearValidate | `(names?: string \| string[]) => void` | 清空全部或指定字段内部错误（外部 `:error-message` 需宿主自行清空） |
| setFieldError | `(name: string, message: string) => boolean` | 命令式设置指定字段错误（传空串清空）；字段键为 `name`，未传时回退 `label` |
