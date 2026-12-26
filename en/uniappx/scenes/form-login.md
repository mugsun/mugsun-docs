---
title: Login Form
demo: pages/scene/form-login
---

# Login Form

Mobile authentication template featuring password and SMS code switching, user agreement gating, built-in resend countdown, and submit throttling.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Segmented](../components/segmented) | `ms-segmented` | Switches between Password and SMS Code login modes |
| [Input](../components/input) | `ms-input` | Phone, masked password, and SMS code inputs with clear/eye controls |
| [Checkbox](../components/checkbox) | `ms-checkbox` | Terms of service and privacy policy consent toggle |
| [Button](../components/button) | `ms-button` | Primary submit button (`loading` + `throttle`) and countdown SMS trigger |
| [Modal](../components/modal) | `ms-modal` | Prompts consent with a one-tap "Agree & Sign in" confirmation |
| [Animation](../components/animation) | `ms-animation` | Subtle shake feedback when validation fails |

## Interaction Recipe

- Share one `phone` ref across both modes so toggling `ms-segmented` preserves what the user already typed.
- Use `ms-button`'s built-in `:countdown="60"` prop for SMS resend timers instead of managing manual `setInterval` cleanup.
- Prompt `ms-modal` with "Agree & Sign in" when consent is unchecked to save the user an extra round-trip tap.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-segmented v-model:value="modeIndex" :options="modes" size="lg" block />

    <ms-input
      v-model="phone"
      type="tel"
      prefix-icon="smartphone-line"
      placeholder="Enter phone number"
      clearable
    />

    <ms-input
      v-if="modeIndex == 0"
      v-model="password"
      type="password"
      prefix-icon="lock-2-line"
      placeholder="Enter password"
    />
    <ms-input
      v-else
      v-model="code"
      type="number"
      prefix-icon="shield-keyhole-line"
      placeholder="Enter SMS code"
    >
      <template #suffix>
        <ms-button size="xs" variant="text" :countdown="60" @click="onSendCode">
          Send code
        </ms-button>
      </template>
    </ms-input>

    <ms-checkbox v-model="agreed" label="I agree to the Terms and Privacy Policy" />

    <ms-button block :loading="submitting" :throttle="600" @click="onLogin">Sign in</ms-button>

    <ms-modal
      v-model:visible="showAgreement"
      title="Terms & Privacy Policy"
      content="Please review and agree to the Terms and Privacy Policy before signing in."
      confirm-text="Agree & Sign in"
      cancel-text="Not now"
      show-cancel
      @confirm="agreeAndLogin"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('login-page'))
const modeIndex = ref(0)
const modes = ['Password', 'SMS Code']
const phone = ref('')
const password = ref('')
const code = ref('')
const agreed = ref(false)
const submitting = ref(false)
const showAgreement = ref(false)

function onSendCode(): void {
  uni.showToast({ title: 'Code sent', icon: 'none' })
}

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

::: details Cross-platform and customization tips
- App store compliance requires the consent checkbox to start unchecked (`agreed = ref(false)`) and link to full legal terms.
- For WeChat phone login or compliance auth bars, pair `ms-button` (`open-type="getPhoneNumber"`) with `ms-auth-bar` from the optional `ms-kits` pack.
:::
