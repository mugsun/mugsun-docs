---
title: 复杂创建表单
demo: pages/scene/form-create
---

# 复杂创建表单

覆盖工单提报、审批单与档案录入的多分组创建页模板，用卡片分区归类 38 类录入、选择、上传与电子签名控件。

适合字段超过 10 项的移动端业务表单；右侧手机演示了完整分组排版、联动校验与懒挂载选择器。

## 组件组合

| 类别 | 组件与标签 | 在本页的职责 |
| --- | --- | --- |
| 容器与分组 | [Form](../components/form)（`ms-form`）、[Form Item](../components/form-item)、[Cell Group](../components/cell-group) | 集中校验、卡片分组自动去重框与首错滚动定位 |
| 文本录入 | [Input](../components/input)（`ms-input`）、[Textarea](../components/textarea)、[Input Tag](../components/input-tag) | 单行输入、多行说明与标签化关键词录入 |
| 布尔与数值 | [Switch](../components/switch)、[Radio](../components/radio)、[Checkbox](../components/checkbox)、[Stepper](../components/stepper)、[Slider](../components/slider) | 开关状态、单多选项与区间数值调节 |
| 弹层选择 | [Picker](../components/picker)、[Picker Date](../components/picker-date)、[Picker City](../components/picker-city)、[Calendar](../components/calendar)、[Cascader](../components/cascader) | 底部滚轮、省市区、日期与多级分类选择 |
| 附件与签署 | [Upload](../components/upload)、[Sign Board](../components/sign-board)、[Code Input](../components/code-input) | 图片附件上传、手写电子签名与核验码输入 |

## 页面骨架

```vue
<template>
  <scroll-view :class="pageClass" direction="vertical" :scroll-top="scrollTop">
    <ms-form
      ref="formRef"
      :model="form"
      label-align="left"
      scroll-to-first-error
      @scroll-error="onScrollError"
    >
      <ms-cell-group theme="card" title="基本信息">
        <ms-form-item label="申请标题" name="title" required>
          <ms-input v-model="form.title" placeholder="请输入标题" clearable trim />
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

    <ms-button block :loading="submitting" :throttle="600" @click="onSubmit">提交</ms-button>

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
const scrollTop = ref(0)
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
  formRef.value?.clearValidate('city')
}

function onScrollError(payload: { top: number }): void {
  scrollTop.value = payload.top
}

async function onSubmit(): Promise<void> {
  if (submitting.value) return
  const res = await formRef.value?.validateAsync()
  if (res == null || !res.valid) {
    uni.showToast({ title: '请完善必填项', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    // 替换为真实创建接口；字段错误可用 formRef.value?.setFieldError() 回填
    await new Promise((resolve) => setTimeout(resolve, 600))
    uni.showToast({ title: '提交成功', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## 接入真实接口与状态管理

- 表单项置于 `ms-cell-group theme="card"` 时，内部输入框自动隐藏外框，杜绝「框套框」。
- 用 `:model="form"` 与 `validateAsync()` 统一校验，接口报错时调 `setFieldError()` 回显。
- 省市区、日历与级联等重型选择器采用 `v-if="mounted"` 首次点击懒挂载，显著缩短首屏初始化耗时。
- 编辑草稿离开前可在 `onBackPress` 比对脏状态，弹出 `ms-modal` 提醒保存或放弃修改。

::: details 跨端提示与避坑
- 表单在 `scroll-view` 内滚动时监听 `@scroll-error` 更新 `scrollTop`，让报错项滚入视口。
- 平板或折叠屏展开态下给 `ms-form` 加 `constrain-width`，自动限宽居中提升长表单阅读体验。
- 选择器回填 `form.city` 后顺手调用 `clearValidate('city')`，立即消除之前的必填红字提示。
- 含图片上传的长表单，提交前先校验附件列表无 `uploading` 状态项，避免漏传半成品文件。
:::
