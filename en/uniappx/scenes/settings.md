---
title: Settings Page
demo: pages/scene/settings
---

# Settings Page

System preferences template combining grouped colored-icon cells, notification and large-font toggles, live theme and locale sheets, and an async sign-out dialog.

Ideal for profile settings and appearance studios—test Dark/Light mode, language switching, and accessible large text live in the right-hand preview.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Cell Group](../components/cell-group) | `ms-cell-group` | Organizes notifications, appearance, language, and account into cards |
| [Cell](../components/cell) | `ms-cell` | Renders colored icon tiles, current values (`note`), and chevrons |
| [Switch](../components/switch) | `ms-switch` | Embedded in `#note` for push and large-text toggles |
| [Action Sheet](../components/action-sheet) | `ms-action-sheet` | Picks appearance mode (System/Light/Dark) and interface locale |
| [Modal](../components/modal) | `ms-modal` | Danger async confirmation before clearing cache or signing out |
| [Progress](../components/progress) | `ms-progress` | Optional bar showing local cache usage |

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Settings" :fixed="false" />

    <scroll-view class="settings-body" direction="vertical">
      <ms-cell-group theme="card" title="Notifications & Appearance">
        <ms-cell icon="notification-3-line" icon-theme="danger" title="Push Notifications">
          <template #note>
            <ms-switch v-model="pushEnabled" @change="onTogglePush" />
          </template>
        </ms-cell>
        <ms-cell icon="font-size-2" icon-theme="warning" title="Large Text">
          <template #note>
            <ms-switch :model-value="isLargeFont" @update:model-value="onToggleFont" />
          </template>
        </ms-cell>
        <ms-cell
          icon="contrast-2-line"
          icon-theme="primary"
          title="Appearance"
          :note="themeLabel"
          arrow
          @click="showTheme = true"
        />
        <ms-cell
          icon="translate-2"
          icon-theme="success"
          title="Language"
          :note="langLabel"
          arrow
          @click="showLang = true"
        />
      </ms-cell-group>

      <ms-cell-group theme="card" title="Account">
        <ms-cell title="Sign out" clickable @click="showLogout = true" />
      </ms-cell-group>
    </scroll-view>

    <ms-action-sheet
      v-model:visible="showTheme"
      :items="themeOptions"
      description="Choose appearance"
      @select="onPickTheme"
    />
    <ms-action-sheet
      v-model:visible="showLang"
      :items="langOptions"
      description="Choose language"
      @select="onPickLang"
    />
    <ms-modal
      v-model:visible="showLogout"
      title="Sign out?"
      content="You will need to sign in again to sync your data."
      theme="danger"
      confirm-text="Sign out"
      show-cancel
      :before-confirm="onConfirmLogout"
    />
  </view>
</template>

<script setup lang="ts">
import {
  msFontScale,
  msThemeClass,
  msThemeMode,
  setMsFontScale,
  setMsLocale,
  setMsTheme,
  syncMsNavBar,
} from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('settings-page'))
const pushEnabled = ref(true)
const langLabel = ref('English')
const showTheme = ref(false)
const showLang = ref(false)
const showLogout = ref(false)

const isLargeFont = computed((): boolean => msFontScale.value == 'lg')

const themeOptions: Record<string, any>[] = [
  { label: 'System', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]

const themeLabel = computed((): string => {
  const hit = themeOptions.find((item) => item['value'] == msThemeMode.value)
  return hit != null ? (hit['label'] as string) : 'System'
})

const langOptions: Record<string, any>[] = [
  { label: '简体中文', value: 'zh-CN' },
  { label: 'English', value: 'en-US' },
]

function onTogglePush(val: boolean): void {
  // Sync preference to backend; roll back pushEnabled.value = !val on failure
  console.log('pushEnabled:', val)
}

function onToggleFont(val: boolean): void {
  setMsFontScale(val ? 'lg' : 'normal')
}

function onPickTheme(index: number): void {
  setMsTheme(themeOptions[index]['value'] as 'auto' | 'light' | 'dark')
}

function onPickLang(index: number): void {
  const opt = langOptions[index]
  langLabel.value = opt['label'] as string
  setMsLocale(opt['value'] as 'zh-CN' | 'en-US')
}

async function onConfirmLogout(): Promise<boolean> {
  // Revoke server session, clear local tokens/caches, then reLaunch to login
  await new Promise((resolve) => setTimeout(resolve, 400))
  uni.showToast({ title: 'Signed out', icon: 'none' })
  return true
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## Wiring Real APIs and State

- Read `msThemeMode` and `msFontScale` directly and call `setMsTheme()`, `setMsLocale()`, and `setMsFontScale()` so every `ms-ui` component updates and persists immediately.
- Wire sign-out into `ms-modal`'s `before-confirm` async hook to revoke server sessions before wiping local tokens and account-scoped storage.
- For server-backed switches like push notifications, update optimistically and revert `pushEnabled` if the API call fails.
- To expose brand presets, add one more row calling `setMsBrandPreset()` across the four built-in palettes.

::: details Cross-platform tips and gotchas
- `setMsTheme()` updates the active page's native navigation bar immediately; previously stacked pages resync through `onPageShow -> syncMsNavBar()`.
- Mobile store compliance guidelines generally require Privacy Settings and Permanent Account Deletion rows inside Settings—add them to the Account card.
- When changing locale, call both `setMsLocale()` and `uni.setLocale()` so system dialogs and `ms-ui` labels stay in sync.
:::
