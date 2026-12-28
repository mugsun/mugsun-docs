---
title: Form 表单
demo: pages/demo/form/form
---

# Form 表单

数据录入与校验容器，配合 `ms-cell-group` 自动呈现无重框卡片表单，支持集中 `model`、`rules`、并发异步校验与首错滚动定位。

## 集中模型与异步校验

将表单对象传给 `:model`、规则传给 `:rules`，子项声明 `name` 自动取值，调 `validateAsync()` 并发校验：

```vue
<template>
  <ms-form
    ref="formRef"
    :model="form"
    :rules="rules"
    scroll-to-first-error
    @submit="onValidSubmit"
  >
    <ms-cell-group theme="card">
      <ms-form-item label="用户名" name="username" required>
        <ms-input v-model="form.username" placeholder="请输入用户名" clearable />
      </ms-form-item>
      <ms-form-item label="手机号" name="phone" required rule="phone">
        <ms-input v-model="form.phone" type="tel" placeholder="请输入手机号" clearable />
      </ms-form-item>
    </ms-cell-group>
  </ms-form>
  <ms-button block @click="onSubmit">校验并提交</ms-button>
</template>

<script setup lang="ts">
import type { MsFormRule } from '@/uni_modules/ms-ui'

const formRef = ref<MsFormComponentPublicInstance | null>(null)
const form = reactive({
  username: '',
  phone: '',
})

const rules: Record<string, MsFormRule[]> = {
  username: [
    { min: 2, message: '用户名至少 2 个字符' },
    {
      asyncValidator: async (val: any): Promise<string> => {
        return String(val) == 'admin' ? '该用户名已被占用' : ''
      },
    },
  ],
}

async function onSubmit(): Promise<void> {
  const res = await formRef.value?.validateAsync()
  if (res != null && res.valid) {
    uni.showToast({ title: '校验通过', icon: 'none' })
  }
}

function onValidSubmit(): void {
  console.log('submit passed')
}
</script>
```

## 顶部标签与只读态

设 `label-align="top"` 保留外框；审核页用 `readonly` 锁表，宽屏加 `constrain-width` 自动居中：

```vue
<template>
  <ms-form label-align="top" :readonly="previewMode" constrain-width>
    <ms-form-item label="项目名称" required>
      <ms-input v-model="projectName" placeholder="请输入项目名称" />
    </ms-form-item>
    <ms-form-item label="项目说明" :bordered="false">
      <ms-textarea v-model="projectDesc" placeholder="请输入简介" />
    </ms-form-item>
  </ms-form>
</template>

<script setup lang="ts">
const previewMode = ref(false)
const projectName = ref('')
const projectDesc = ref('')
</script>
```

## 局部字段校验与服务端错误回填

发送验证码前可只校验单个字段，不覆盖其他错误也不误发 `submit`；服务端返回字段冲突时用 `setFieldError()` 直接高亮对应项：

```ts
// 仅校验手机号字段（不触发整表 submit）
function onSendSms(): void {
  if (!formRef.value?.validate('phone')) return
  // 调用发码接口...
}

// 接口返回 400 字段冲突后，直接高亮指定表单项
function onApiConflict(): void {
  formRef.value?.setFieldError('phone', '该手机号已注册')
}
```

::: details 跨端提示与避坑
- 默认 `labelAlign` 为 `'left'`、`labelWidth` 为 `88`，刚好容纳四字标签与必填星号不折行。
- 表单统一 `14px/24px` 字号与 `44px/66px` 对称行高，大字模式自动等比放大。
- 报错态右列 `4px` 衔接并原地替代 `help` 提示，支持 `errorIcon` 与 `errorAlign` 继承。
- 仅同步规则调 `validate()`，含异步规则调 `validateAsync()`，内置单调序号防连点竞态。
- `scroll-to-first-error` 默认页面滚动；嵌在自定义 `scroll-view` 内监听 `@scroll-error`。
- 表单内放 `form-type="submit"` 按钮会自动联动提交并走 `validateAsync()`。
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| model | `Record<string, any> \| null` | `null` | 集中表单数据对象，子项按 `name` 自动读取 |
| rules | `Record<string, MsFormRule[]>` | `{}` | 表单级校验规则表，按 `name` 与子项规则合并 |
| labelAlign | `'left' \| 'right' \| 'top'` | `'left'` | 子项标签对齐方式 |
| labelWidth | `number` | `88` | 标签列宽度（px） |
| colon | `boolean` | `false` | 标签后是否显示冒号 |
| showErrorMessage | `boolean` | `true` | 是否在表单项下方展示错误文案 |
| errorIcon | `boolean` | `false` | 校验失败时是否在错误文案前显示告警图标（子项可继承覆盖） |
| errorAlign | `'auto' \| 'left' \| 'right'` | `'auto'` | 错误文案对齐方式：`auto` 跟随内容对齐 / `left` / `right` |
| disabled | `boolean` | `false` | 整表禁用并向下透传给子输入控件 |
| readonly | `boolean` | `false` | 整表只读并向下透传给子输入控件 |
| fieldBox | `'auto' \| 'show' \| 'hide'` | `'auto'` | 内部输入控件外框策略（卡片内默认自动去框） |
| scrollToFirstError | `boolean` | `false` | 校验失败时自动滚动到首个报错项 |
| scrollOffset | `number` | `16` | 滚动到首错项时的顶部留白（px） |
| constrainWidth | `boolean` | `false` | 宽屏、平板或折叠屏下自动限宽居中 |
| haptic | `boolean` | `true` | 校验失败时触发中度触觉反馈 |
| validateTick | `number` | `0` | 自增触发全量异步校验（兼容旧写法） |
| resetTick | `number` | `0` | 自增清空全部错误并派发 `reset`（兼容旧写法） |
| customClass | `string` | `''` | 外部自定义样式类 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| validate | `(valid: boolean, errors: MsFormFieldError[])` | 校验完成后触发，附带全部错误快照 |
| submit | `(valid: boolean)` | 全量校验通过时触发（局部单字段校验不触发） |
| error | `(message: string, errors: MsFormFieldError[])` | 校验失败时触发，首参为首条格式化错误 |
| reset | `(done: boolean)` | 调用 `reset()` / `resetFields()` 清空错误时触发 |
| scroll-error | `(payload: { name: string, top: number, itemTop: number })` | 触发首错滚动前回调，便于自定义容器滚动 |

## 方法

通过组件的 `ref` 调用，写法见[调用组件的方法](/uniappx/#methods)。

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| validate | `(names?: string \| string[], options?: { silent?: boolean }) => boolean` | 同步执行全量或局部校验 |
| validateAsync | `(names?: string \| string[], options?: { silent?: boolean }) => Promise<{ valid: boolean, errors: MsFormFieldError[] }>` | 并发执行含异步规则的全量或局部校验 |
| getErrors | `() => MsFormFieldError[]` | 返回最近一次校验的错误列表副本 |
| clearValidate | `(names?: string \| string[]) => void` | 清空全部或指定字段内部错误（不触发 `reset`） |
| reset / resetFields | `() => void` | 清空全部校验错误并触发 `reset` 事件 |
| setFieldError | `(name: string, message: string) => boolean` | 命令式设置指定字段错误（传空串清空） |
