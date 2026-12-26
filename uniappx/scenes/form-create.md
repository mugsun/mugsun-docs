---
title: 复杂创建表单
demo: pages/scene/form-create
---

# 复杂创建表单

覆盖移动端中后台全量录入需求的创建页模板，按卡片分组承载 38 种表单控件。

## 用到的组件

- 表单基础：[Form 表单](../components/form) · [Form Item 表单项](../components/form-item) · [Cell Group 单元格组](../components/cell-group) · [Input 输入](../components/input) · [Textarea 多行输入](../components/textarea)
- 选择与开关：[Switch 开关](../components/switch) · [Radio 单选](../components/radio) · [Checkbox 多选](../components/checkbox) · [Stepper 步进器](../components/stepper) · [Slider 滑块](../components/slider) · [Rate 评分](../components/rate)
- 弹层选择：[Picker 选择器](../components/picker) · [Picker Date 日期](../components/picker-date) · [Picker City 城市](../components/picker-city) · [Calendar 日历](../components/calendar) · [Cascader 级联](../components/cascader)
- 扩展录入：[Upload 上传](../components/upload) · [Sign Board 签名板](../components/sign-board) · [Code Input 验证码](../components/code-input) · [Input Tag 标签输入](../components/input-tag)

## 核心要点

- 表单项放在 `ms-cell-group theme="card"` 内时自动去掉内嵌输入框边框，杜绝「框中框」。
- 选择类字段通过 `ms-form-item` 的 `text` / `arrow` 属性点击弹出对应选择器。
- 通过 `formRef.value?.validate()` 同步完成全表校验并高亮首条出错字段。

## 页面骨架

```vue
<template>
  <scroll-view :class="pageClass" direction="vertical">
    <ms-form ref="formRef">
      <ms-cell-group theme="card" title="基本信息">
        <ms-form-item label="标题" name="title" :value="title" required>
          <ms-input v-model="title" placeholder="请输入名称" clearable />
        </ms-form-item>
        <ms-form-item label="所在城市" :text="city" placeholder="请选择" arrow @click="showCity = true" />
        <ms-form-item label="是否公开" content-align="right">
          <ms-switch v-model="isPublic" />
        </ms-form-item>
      </ms-cell-group>
    </ms-form>

    <ms-button block @click="onSubmit">提交</ms-button>
    <ms-picker-city v-model:visible="showCity" v-model="cityCodes" @confirm="onCityConfirm" />
  </scroll-view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('form-page'))
const formRef = ref<MsFormComponentPublicInstance | null>(null)
const title = ref('')
const city = ref('')
const cityCodes = ref([] as string[])
const isPublic = ref(true)
const showCity = ref(false)

function onCityConfirm(labels: string[]): void {
  city.value = labels.join(' / ')
}

function onSubmit(): void {
  const valid = formRef.value?.validate() ?? false
  uni.showToast({ title: valid ? '提交成功' : '请完善必填项', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
