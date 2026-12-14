---
title: Login Form
demo: pages/scene/form-login
---

# Login Form

Mobile sign-in template supporting password and SMS verification modes, agreement checks, and loading feedback.

## Components Used

- [Segmented](../components/segmented) · [Input](../components/input) · [Checkbox](../components/checkbox)
- [Button](../components/button) · [Modal](../components/modal) · [Icon](../components/icon) · [Animation](../components/animation)

## Key Highlights

- `ms-segmented` toggles between password and SMS modes while sharing the phone input state.
- Built-in password visibility toggle and clear button; prompts an `ms-modal` if terms are unchecked.
- Submit button binds `loading` to prevent double submission in both light and dark themes.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-segmented v-model="mode" :options="modes" block />

    <ms-input v-model="phone" type="number" prefix-icon="call" placeholder="Phone number" clearable />
    <ms-input
      v-if="mode == 'pwd'"
      v-model="password"
      type="password"
      prefix-icon="lock-closed"
      placeholder="Password"
    />
    <ms-input v-else v-model="code" type="number" prefix-icon="key" placeholder="Verification code" />

    <ms-checkbox v-model="agreed" label="I agree to the Terms and Privacy Policy" />
    <ms-button block :loading="submitting" @click="onLogin">Sign in</ms-button>

    <ms-modal
      v-model:visible="showAgreement"
      title="Accept Terms"
      content="Please accept the Terms and Privacy Policy before continuing."
      confirm-text="Agree & Sign in"
      show-cancel
      @confirm="agreeAndLogin"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('login-page'))
const mode = ref('pwd')
const modes: Record<string, any>[] = [
  { label: 'Password', value: 'pwd' },
  { label: 'SMS Code', value: 'sms' },
]
const phone = ref('')
const password = ref('')
const code = ref('')
const agreed = ref(false)
const submitting = ref(false)
const showAgreement = ref(false)

function onLogin(): void {
  if (!agreed.value) {
    showAgreement.value = true
    return
  }
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    uni.showToast({ title: 'Signed in', icon: 'none' })
  }, 600)
}

function agreeAndLogin(): void {
  agreed.value = true
  onLogin()
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
