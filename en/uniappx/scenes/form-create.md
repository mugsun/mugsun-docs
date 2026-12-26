---
title: Complex Create Form
demo: pages/scene/form-create
---

# Complex Create Form

Grouped card form template for approvals, tickets, and profile onboarding, organizing 38 input, picker, upload, and signature controls with unified validation.

## Component Composition

| Category | Components & tags | Role in this scene |
| --- | --- | --- |
| Container & Grouping | [Form](../components/form) (`ms-form`), [Form Item](../components/form-item), [Cell Group](../components/cell-group) | Central validation, borderless card grouping, and scroll-to-error |
| Text Entry | [Input](../components/input) (`ms-input`), [Textarea](../components/textarea), [Input Tag](../components/input-tag) | Single-line fields, multi-line descriptions, and tag arrays |
| Choices & Numeric | [Switch](../components/switch), [Radio](../components/radio), [Checkbox](../components/checkbox), [Stepper](../components/stepper), [Slider](../components/slider) | Boolean toggles, selections, and bounded numeric controls |
| Pickers | [Picker](../components/picker), [Picker Date](../components/picker-date), [Picker City](../components/picker-city), [Calendar](../components/calendar), [Cascader](../components/cascader) | Bottom wheel, region, date, and multi-level category selectors |
| Attachments & Signing | [Upload](../components/upload), [Sign Board](../components/sign-board), [Code Input](../components/code-input) | File uploads, handwritten signatures, and verification codes |

## Interaction Recipe

- Placing fields inside `ms-cell-group theme="card"` automatically hides inner `ms-input` borders to prevent double framing.
- Pass `:model="form"` and `scroll-to-first-error` to `ms-form`, then call `validateAsync()` on submit to run sync and async rules concurrently.
- Lazily mount heavy pickers (city, date, calendar) with `v-if="mounted"` on first tap so initial page mount stays fast.

## Page Skeleton

```vue
<template>
  <scroll-view :class="pageClass" direction="vertical">
    <ms-form ref="formRef" :model="form" label-align="left" scroll-to-first-error>
      <ms-cell-group theme="card" title="Basic Information">
        <ms-form-item label="Title" name="title" required>
          <ms-input v-model="form.title" placeholder="Enter title" clearable />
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

    <ms-button block :loading="submitting" @click="onSubmit">Submit</ms-button>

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
    uni.showToast({ title: 'Please check required fields', icon: 'none' })
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    uni.showToast({ title: 'Submitted', icon: 'none' })
  }, 600)
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details Cross-platform and customization tips
- When the form scrolls inside a custom `scroll-view`, listen to `@scroll-error` on `ms-form` to scroll the container to the reported field offset.
- Add `constrain-width` on `ms-form` for tablet and unfolded foldable screens so wide forms center comfortably.
:::
