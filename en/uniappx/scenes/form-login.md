---
title: Login Form
demo: pages/scene/form-login
---

# Login Form

Mobile authentication template combining password and SMS code modes, consent gating, a built-in 60-second resend timer, and submit throttling.

Ideal for phone-based sign-in, enterprise login screens, and mini program auth flows—test both login modes and the agreement modal directly in the right-hand preview.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Segmented](../components/segmented) | `ms-segmented` | Switches between Password and SMS Code login modes |
| [Input](../components/input) | `ms-input` | Phone, masked password, and SMS inputs with clear and eye toggles |
| [Checkbox](../components/checkbox) | `ms-checkbox` | Terms and privacy consent toggle (starts unchecked) |
| [Button](../components/button) | `ms-button` | Primary submit (`loading` + `throttle`) and countdown SMS trigger |
| [Modal](../components/modal) | `ms-modal` | One-tap "Agree & Sign in" confirmation if consent is unchecked |
| [Animation](../components/animation) | `ms-animation` | Subtle shake animation on missing consent or validation failure |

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
      trim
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
        <ms-button
          ref="smsBtnRef"
          size="xs"
          variant="text"
          :countdown="60"
          @click="onSendCode"
        >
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
const smsBtnRef = ref<MsButtonComponentPublicInstance | null>(null)
const modeIndex = ref(0)
const modes = ['Password', 'SMS Code']
const phone = ref('')
const password = ref('')
const code = ref('')
const agreed = ref(false)
const submitting = ref(false)
const showAgreement = ref(false)

async function onSendCode(): Promise<void> {
  if (phone.value.length < 7) {
    smsBtnRef.value?.resetCountdown()
    uni.showToast({ title: 'Enter a valid phone number first', icon: 'none' })
    return
  }
  // Replace with your SMS API; call smsBtnRef.value?.resetCountdown() on failure
  uni.showToast({ title: 'Code sent', icon: 'none' })
}

async function onLogin(): Promise<void> {
  if (submitting.value) return
  if (!agreed.value) {
    showAgreement.value = true
    return
  }
  submitting.value = true
  try {
    // Replace with your sign-in API call and token persistence
    await new Promise((resolve) => setTimeout(resolve, 600))
    uni.showToast({ title: 'Signed in', icon: 'none' })
  } finally {
    submitting.value = false
  }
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

## Wiring Real APIs and State

- Share one `phone` ref across both login modes so switching `ms-segmented` preserves what the user already typed.
- Validate the phone number before sending SMS; if invalid or if the request fails, call `smsBtnRef.value?.resetCountdown()` to unlock the button immediately.
- Wrap sign-in requests in `try / finally` alongside `:throttle="600"` so slow networks never produce duplicate login calls.
- Navigate via `uni.reLaunch` (or replace back to the intercepted target page) after sign-in so pressing Back never returns to the login form.

::: details Cross-platform tips and gotchas
- App store and mini program compliance require the consent box to start unchecked (`agreed = ref(false)`) with clickable links to full legal terms.
- On iOS 26 Vapor, `ms-input` automatically protects unfocused pre-filled password masks so returning to the screen never blanks the field.
- For WeChat one-tap phone login or compliance auth bars, combine `ms-button` (`open-type="getPhoneNumber"`) with `ms-auth-bar` from the optional `ms-kits` pack.
- When connecting to `mugsun-boot` with behavioral captcha enabled, trigger [Slide Verify](../components/slide-verify) before submitting credentials.
:::
