---
title: Form
demo: pages/demo/form/form
---

# Form

Form layout and validation container designed to work with `ms-form-item` and `ms-cell-group`.

## Basic Validation

Call `validate()`, `clearValidate()`, and `setFieldError()` directly on the component `ref`.

```vue
<template>
  <ms-form ref="formRef">
    <ms-cell-group theme="card">
      <ms-form-item label="Name" name="name" :value="name" required>
        <ms-input v-model="name" placeholder="Enter your name" clearable />
      </ms-form-item>
      <ms-form-item label="Phone" name="phone" :value="phone" required rule="phone">
        <ms-input v-model="phone" type="number" placeholder="Enter phone number" clearable />
      </ms-form-item>
    </ms-cell-group>
  </ms-form>
  <ms-button @click="onSubmit">Validate & Submit</ms-button>
</template>

<script setup lang="ts">
const formRef = ref<MsFormComponentPublicInstance | null>(null)
const name = ref('')
const phone = ref('')

function onSubmit(): void {
  const valid = formRef.value?.validate() ?? false
  uni.showToast({ title: valid ? 'Valid' : 'Please fix errors', icon: 'none' })
}
</script>
```

## Top Labels

Set `label-align="top"` to place labels above fields with input borders preserved automatically.

```vue
<template>
  <ms-form label-align="top">
    <ms-form-item label="Project Name" required>
      <ms-input v-model="projectName" placeholder="Enter project name" />
    </ms-form-item>
    <ms-form-item label="Description" :bordered="false">
      <ms-textarea v-model="projectDesc" placeholder="Short summary" />
    </ms-form-item>
  </ms-form>
</template>

<script setup lang="ts">
const projectName = ref('')
const projectDesc = ref('')
</script>
```

## Trailing Actions and Disabled Form

`ms-form-item` supports trailing `action` buttons, `arrow` picker rows, and form-level `disabled`.

```vue
<template>
  <ms-form label-align="left">
    <ms-cell-group theme="card">
      <ms-form-item label="Code" action="Send Code" @action="onSendCode">
        <ms-input v-model="code" type="number" placeholder="Enter code" />
      </ms-form-item>
      <ms-form-item label="City" :text="city" placeholder="Select city" arrow @click="onPickCity" />
    </ms-cell-group>
  </ms-form>
</template>

<script setup lang="ts">
const code = ref('')
const city = ref('')

function onSendCode(): void {
  uni.showToast({ title: 'Code sent', icon: 'none' })
}

function onPickCity(): void {
  city.value = 'Hangzhou'
}
</script>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| labelAlign | `'left' \| 'right' \| 'top'` | `'right'` | Label alignment for child items |
| labelWidth | `number` | `81` | Label column width (px) |
| colon | `boolean` | `false` | Append colon after labels |
| showErrorMessage | `boolean` | `true` | Render error messages under items |
| disabled | `boolean` | `false` | Disable entire form |
| fieldBox | `'auto' \| 'show' \| 'hide'` | `'auto'` | Border visibility for nested inputs |
| validateTick | `number` | `0` | Increment to trigger validation (legacy) |
| resetTick | `number` | `0` | Increment to clear errors (legacy) |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| validate | `(valid: boolean)` | Emitted after validation finishes |
| submit | `(valid: boolean)` | Emitted when all items pass |
| error | `(message: string)` | Emitted with the first error message |
| reset | `(done: boolean)` | Emitted when errors are cleared |

## Methods

| Method | Signature | Description |
| --- | --- | --- |
| validate | `() => boolean` | Synchronously validate all items and return result |
| clearValidate | `(names?: string \| string[]) => void` | Clear internal errors for all or selected items (external `:error-message` remains host-controlled) |
| setFieldError | `(name: string, message: string) => boolean` | Imperatively set or clear (`''`) a field error by `name` (falls back to `label`) |
