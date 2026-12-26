---
title: Settings Page
demo: pages/scene/settings
---

# Settings Page

System preferences template with grouped colored-icon cells, notification toggles, theme and language action sheets, cache clearing, and a sign-out confirmation dialog.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Cell Group](../components/cell-group) | `ms-cell-group` | Organizes notifications, appearance, language, and account into cards |
| [Cell](../components/cell) | `ms-cell` | Renders colored icon tiles, current values (`note`), and chevrons |
| [Switch](../components/switch) | `ms-switch` | Placed in `#note` to toggle notification preferences |
| [Action Sheet](../components/action-sheet) | `ms-action-sheet` | Picks appearance mode (System/Light/Dark) and locale |
| [Modal](../components/modal) | `ms-modal` | Confirms destructive actions like clearing cache or signing out |
| [Progress](../components/progress) | `ms-progress` | Optional bar showing local cache footprint |

## Interaction Recipe

- Invoke `setMsTheme()` and `setMsLocale()` directly on selection so every `ms-ui` component updates theme and built-in labels immediately.
- Combine `ms-cell-group theme="card"` with `icon-theme` on `ms-cell` for a native settings layout.
- Mark irreversible actions with `theme="danger"` and `show-cancel` on `ms-modal` to prevent accidental sign-outs.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Settings" :fixed="false" />

    <scroll-view class="settings-body" direction="vertical">
      <ms-cell-group theme="card" title="Notifications & Appearance">
        <ms-cell icon="notification-3-line" icon-theme="danger" title="Push Notifications">
          <template #note>
            <ms-switch v-model="pushEnabled" />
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
      @confirm="onLogout"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, setMsLocale, setMsTheme, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('settings-page'))
const pushEnabled = ref(true)
const themeLabel = ref('System')
const langLabel = ref('English')
const showTheme = ref(false)
const showLang = ref(false)
const showLogout = ref(false)

const themeOptions: Record<string, any>[] = [
  { label: 'System', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]

const langOptions: Record<string, any>[] = [
  { label: '简体中文', value: 'zh-CN' },
  { label: 'English', value: 'en-US' },
]

function onPickTheme(index: number): void {
  const opt = themeOptions[index]
  themeLabel.value = opt['label'] as string
  setMsTheme(opt['value'] as 'auto' | 'light' | 'dark')
}

function onPickLang(index: number): void {
  const opt = langOptions[index]
  langLabel.value = opt['label'] as string
  setMsLocale(opt['value'] as 'zh-CN' | 'en-US')
}

function onLogout(): void {
  uni.showToast({ title: 'Signed out', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details Cross-platform and customization tips
- Expose brand presets and accessible large-text toggles in the same card by calling `setMsBrandPreset()` and `setMsFontScale()`.
- `setMsTheme()` updates the current page's native navigation bar immediately; previously stacked pages resync via `syncMsNavBar()` in `onPageShow`.
:::
