---
title: Complex Create Form
demo: pages/scene/form-create
---

# Complex Create Form

Comprehensive data-entry template organizing 38 form controls inside grouped cards with unified validation.

## Components Used

- Core Form: [Form](../components/form) · [Form Item](../components/form-item) · [Cell Group](../components/cell-group) · [Input](../components/input) · [Textarea](../components/textarea)
- Choices & Controls: [Switch](../components/switch) · [Radio](../components/radio) · [Checkbox](../components/checkbox) · [Stepper](../components/stepper) · [Slider](../components/slider) · [Rate](../components/rate)
- Pickers: [Picker](../components/picker) · [Picker Date](../components/picker-date) · [Picker City](../components/picker-city) · [Calendar](../components/calendar) · [Cascader](../components/cascader)
- Advanced Inputs: [Upload](../components/upload) · [Sign Board](../components/sign-board) · [Code Input](../components/code-input) · [Input Tag](../components/input-tag)

## Key Highlights

- Inputs inside `ms-cell-group theme="card"` automatically drop outer borders to avoid double framing.
- Picker rows use `ms-form-item` (`text`, `placeholder`, `arrow`) to open corresponding bottom pickers.
- Calls `formRef.value?.validate()` synchronously to validate every field and highlight errors.

## Page Skeleton

```vue
<template>
  <scroll-view :class="pageClass" direction="vertical">
    <ms-form ref="formRef">
      <ms-cell-group theme="card" title="Basic Information">
        <ms-form-item label="Title" name="title" :value="title" required>
          <ms-input v-model="title" placeholder="Enter title" clearable />
        </ms-form-item>
        <ms-form-item label="City" :text="city" placeholder="Select city" arrow @click="showCity = true" />
        <ms-form-item label="Public" content-align="right">
          <ms-switch v-model="isPublic" />
        </ms-form-item>
      </ms-cell-group>
    </ms-form>

    <ms-button block @click="onSubmit">Submit</ms-button>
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
  uni.showToast({ title: valid ? 'Submitted' : 'Please check required fields', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
