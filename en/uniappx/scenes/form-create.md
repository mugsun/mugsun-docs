---
title: Complex Create Form
demo: pages/scene/form-create
---

# Complex Create Form

Multi-section data-entry template for work orders, approvals, and onboarding flows—organizing 38 input, picker, upload, and signature controls inside clean grouped cards.

Ideal for mobile forms with 10+ fields. Test card grouping, unified validation, and lazy-mounted pickers directly in the right-hand preview.

## Component Composition

| Category | Components & tags | Role in this scene |
| --- | --- | --- |
| Container & Grouping | [Form](../components/form) (`ms-form`), [Form Item](../components/form-item), [Cell Group](../components/cell-group) | Central validation, borderless card grouping, and scroll-to-error |
| Text Entry | [Input](../components/input) (`ms-input`), [Textarea](../components/textarea), [Input Tag](../components/input-tag) | Single-line fields, multi-line descriptions, and tag arrays |
| Choices & Numeric | [Switch](../components/switch), [Radio](../components/radio), [Checkbox](../components/checkbox), [Stepper](../components/stepper), [Slider](../components/slider) | Boolean toggles, selections, and bounded numeric controls |
| Pickers | [Picker](../components/picker), [Picker Date](../components/picker-date), [Picker City](../components/picker-city), [Calendar](../components/calendar), [Cascader](../components/cascader) | Bottom wheel, region, date, and multi-level category selectors |
| Attachments & Signing | [Upload](../components/upload), [Sign Board](../components/sign-board), [Code Input](../components/code-input) | File uploads, handwritten signatures, and verification codes |

## Page Skeleton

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
      <ms-cell-group theme="card" title="Basic Information">
        <ms-form-item label="Title" name="title" required>
          <ms-input v-model="form.title" placeholder="Enter title" clearable trim />
        </ms-form-item>
        <ms-form-item
          label="City"
          name="city"
          :text="form.city"
          placeholder="Select city"
          required
          arrow
          @click="openCity"
        />
        <ms-form-item label="Public" content-align="right">
          <ms-switch v-model="form.isPublic" />
        </ms-form-item>
      </ms-cell-group>
    </ms-form>

    <ms-button block :loading="submitting" :throttle="600" @click="onSubmit">Submit</ms-button>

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
    uni.showToast({ title: 'Please check required fields', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    // Replace with your API call; map field errors via formRef.value?.setFieldError()
    await new Promise((resolve) => setTimeout(resolve, 600))
    uni.showToast({ title: 'Submitted', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## Wiring Real APIs and State

- Placing fields inside `ms-cell-group theme="card"` suppresses inner input borders automatically to eliminate double framing.
- Drive validation centrally with `:model="form"` and `validateAsync()`, then surface server-side 400 conflicts directly via `setFieldError()`.
- Lazily mount heavy overlays (city picker, calendar, cascader) with `v-if="mounted"` on first tap so initial page render stays snappy.
- Track dirty state and prompt an `ms-modal` inside `onBackPress` before discarding unsaved drafts.

::: details Cross-platform tips and gotchas
- When the form scrolls inside a custom `scroll-view`, listen to `@scroll-error` and update `scrollTop` so invalid fields reliably scroll into view.
- Add `constrain-width` on `ms-form` so tablet and unfolded foldable viewports center wide forms cleanly.
- Call `clearValidate('city')` right after picker confirmation so prior required-field error copy clears immediately.
- If the form includes `ms-upload`, verify no file is still in `uploading` status before submitting the payload.
:::
