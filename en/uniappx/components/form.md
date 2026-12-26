---
title: Form
demo: pages/demo/form/form
---

# Form

Form layout and validation container supporting centralized `model` and `rules`, concurrent async validation, scroll-to-first-error, and wide-screen width clamping.

## Centralized model and async validation

Bind your data object to `:model` and validation rules to `:rules`. Child `ms-form-item` fields read values by `name` automatically and run concurrently via `validateAsync()`.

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
      <ms-form-item label="Username" name="username" required>
        <ms-input v-model="form.username" placeholder="Enter username" clearable />
      </ms-form-item>
      <ms-form-item label="Phone" name="phone" required rule="phone">
        <ms-input v-model="form.phone" type="tel" placeholder="Enter phone number" clearable />
      </ms-form-item>
    </ms-cell-group>
  </ms-form>
  <ms-button block @click="onSubmit">Validate & Submit</ms-button>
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
    { min: 2, message: 'At least 2 characters required' },
    {
      asyncValidator: async (val: any): Promise<string> => {
        return String(val) == 'admin' ? 'Username is already taken' : ''
      },
    },
  ],
}

async function onSubmit(): Promise<void> {
  const res = await formRef.value?.validateAsync()
  if (res != null && res.valid) {
    uni.showToast({ title: 'Validation passed', icon: 'none' })
  }
}

function onValidSubmit(): void {
  console.log('submit passed')
}
</script>
```

## Top labels and read-only mode

Set `label-align="top"` to place labels above bordered inputs, and use `readonly` or `disabled` to lock every nested field at once.

```vue
<template>
  <ms-form label-align="top" :readonly="previewMode" constrain-width>
    <ms-form-item label="Project Name" required>
      <ms-input v-model="projectName" placeholder="Enter project name" />
    </ms-form-item>
    <ms-form-item label="Description" :bordered="false">
      <ms-textarea v-model="projectDesc" placeholder="Short summary" />
    </ms-form-item>
  </ms-form>
</template>

<script setup lang="ts">
const previewMode = ref(false)
const projectName = ref('')
const projectDesc = ref('')
</script>
```

## Partial validation and server errors

Pass a field name or array to `validate('phone')` or `validateAsync(['phone'])` to check a subset without overwriting other errors or firing `submit`.

When your API returns field-level validation errors, call `setFieldError('phone', 'Already registered')` to highlight the target field directly.

::: details Cross-platform tips and gotchas
- Defaults are `labelAlign="left"` and `labelWidth={88}` so four-character labels with required markers stay on one line.
- Use `validate()` for synchronous checks and `validateAsync()` whenever any async rule exists; a monotonic sequence guard prevents race conditions on rapid taps.
- `scroll-to-first-error` calls `uni.pageScrollTo` by default; if the form lives inside a custom `scroll-view`, listen to `@scroll-error` to scroll your container manually.
- Placing `<ms-button form-type="submit">` inside `<ms-form>` triggers native form submit and automatically executes `validateAsync()`.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| model | `Record<string, any> \| null` | `null` | Centralized form data object read automatically by child `name` |
| rules | `Record<string, MsFormRule[]>` | `{}` | Form-level validation rules merged with item-level rules |
| labelAlign | `'left' \| 'right' \| 'top'` | `'left'` | Child label alignment |
| labelWidth | `number` | `88` | Label column width (px) |
| colon | `boolean` | `false` | Append colon after labels |
| showErrorMessage | `boolean` | `true` | Render validation errors under items |
| disabled | `boolean` | `false` | Disables all nested form controls |
| readonly | `boolean` | `false` | Sets all nested form controls to read-only |
| fieldBox | `'auto' \| 'show' \| 'hide'` | `'auto'` | Inner input border behavior (`auto` hides boxes in cards) |
| scrollToFirstError | `boolean` | `false` | Auto-scroll to first invalid item on non-silent failure |
| scrollOffset | `number` | `16` | Top margin reserved above scrolled error item (px) |
| constrainWidth | `boolean` | `false` | Centers and caps width on tablets and unfolded foldables |
| haptic | `boolean` | `true` | Triggers medium haptic feedback on validation failure |
| validateTick | `number` | `0` | Increment to trigger full async validation (legacy) |
| resetTick | `number` | `0` | Increment to clear errors and emit `reset` (legacy) |
| customClass | `string` | `''` | Custom root CSS class |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| validate | `(valid: boolean, errors: MsFormFieldError[])` | Emitted after validation finishes with error snapshot |
| submit | `(valid: boolean)` | Emitted when full validation passes (not emitted on partial checks) |
| error | `(message: string, errors: MsFormFieldError[])` | Emitted on failure with formatted first message and error list |
| reset | `(done: boolean)` | Emitted when `reset()` / `resetFields()` runs |
| scroll-error | `(payload: { name: string, top: number, itemTop: number })` | Emitted before scrolling to first invalid field |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Signature | Description |
| --- | --- | --- |
| validate | `(names?: string \| string[], options?: { silent?: boolean }) => boolean` | Synchronously validate all or specified fields |
| validateAsync | `(names?: string \| string[], options?: { silent?: boolean }) => Promise<{ valid: boolean, errors: MsFormFieldError[] }>` | Concurrently run sync and async validators |
| getErrors | `() => MsFormFieldError[]` | Returns a snapshot of errors from the latest run |
| clearValidate | `(names?: string \| string[]) => void` | Clears internal errors for all or named fields without firing `reset` |
| reset / resetFields | `() => void` | Clears all validation errors and emits `reset` |
| setFieldError | `(name: string, message: string) => boolean` | Imperatively sets or clears (`''`) an error by field `name` |
