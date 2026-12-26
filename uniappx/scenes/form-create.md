---
title: 复杂创建表单
demo: pages/scene/form-create
---

# 复杂创建表单

面向审批申请、工单录入与档案填写的多分组表单模板，按卡片归类 38 种常见输入、选择、上传与签名控件。

## 组件组合

| 类别 | 组件与标签 | 在本页的职责 |
| --- | --- | --- |
| 容器与分组 | [Form](../components/form)（`ms-form`）、[Form Item](../components/form-item)、[Cell Group](../components/cell-group) | 统一集中校验、卡片分组去重框与首错滚动定位 |
| 文本录入 | [Input](../components/input)（`ms-input`）、[Textarea](../components/textarea)、[Input Tag](../components/input-tag) | 单行输入、多行说明与标签化关键词录入 |
| 布尔与数值 | [Switch](../components/switch)、[Radio](../components/radio)、[Checkbox](../components/checkbox)、[Stepper](../components/stepper)、[Slider](../components/slider) | 开关状态、单多选项与区间数值调节 |
| 弹层选择 | [Picker](../components/picker)、[Picker Date](../components/picker-date)、[Picker City](../components/picker-city)、[Calendar](../components/calendar)、[Cascader](../components/cascader) | 底部滚轮、省市区、日期与多级分类选择 |
| 附件与签署 | [Upload](../components/upload)、[Sign Board](../components/sign-board)、[Code Input](../components/code-input) | 图片附件上传、手写电子签名与核验码输入 |

## 交互要点

- 将表单项放进 `ms-cell-group theme="card"` 时，内部 `ms-input` 自动收起外边框，避免出现双重边框。
- `ms-form` 传入 `:model="form"` 与 `scroll-to-first-error`，提交调 `validateAsync()` 校验。
- 重型弹层选择器（日期、省市区、日历）建议配合 `v-if="mounted"` 懒挂载，保持页面首屏秒开。

## 页面骨架

```vue
<template>
  <scroll-view :class="pageClass" direction="vertical">
    <ms-form ref="formRef" :model="form" label-align="left" scroll-to-first-error>
      <ms-cell-group theme="card" title="基本信息">
        <ms-form-item label="申请标题" name="title" required>
          <ms-input v-model="form.title" placeholder="请输入标题" clearable />
        </ms-form-item>
        <ms-form-item
          label="所在城市"
          name="city"
          :text="form.city"
          placeholder="请选择"
          required
          arrow
          @click="openCity"
        />
        <ms-form-item label="是否公开" content-align="right">
          <ms-switch v-model="form.isPublic" />
        </ms-form-item>
      </ms-cell-group>
    </ms-form>

    <ms-button block :loading="submitting" @click="onSubmit">提交</ms-button>

    <ms-picker-city
      v-if="cityMounted"
      v-model:visible="showCity"
      v-model:value="cityIndexes"
      @confirm="onCityConfirm"
    />
  </scroll-view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('form-page'))
const formRef = ref<MsFormComponentPublicInstance | null>(null)
const form = reactive({
  title: '',
  city: '',
  isPublic: true,
})
const cityMounted = ref(false)
const showCity = ref(false)
const cityIndexes = ref<number[]>([])
const submitting = ref(false)

function openCity(): void {
  cityMounted.value = true
  showCity.value = true
}

function onCityConfirm(_indexes: number[], label: string): void {
  form.city = label
}

async function onSubmit(): Promise<void> {
  if (submitting.value) return
  const res = await formRef.value?.validateAsync()
  if (res == null || !res.valid) {
    uni.showToast({ title: '请完善必填项', icon: 'none' })
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    uni.showToast({ title: '提交成功', icon: 'none' })
  }, 600)
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details 跨端与定制建议
- 表单在 `scroll-view` 内滚动时，监听 `@scroll-error` 按返回偏移自行滚动容器。
- 平板或折叠屏展开态下给 `ms-form` 加上 `constrain-width`，表单会自动限宽居中以提升阅读舒适度。
:::
