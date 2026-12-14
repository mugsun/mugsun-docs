---
title: Settings Page
demo: pages/scene/settings
---

# Settings Page

System preferences template with grouped colored-icon cells, notification toggles, theme action sheet, and logout dialog.

## Components Used

- [Navbar](../components/navbar) · [Cell](../components/cell) · [Switch](../components/switch)
- [Action Sheet](../components/action-sheet) · [Modal](../components/modal) · [Icon](../components/icon) · [Animation](../components/animation)

## Key Highlights

- Grouped `ms-cell-group theme="card"` rows with `icon-theme` tiles deliver native settings aesthetics.
- Single-select options such as appearance mode open an `ms-action-sheet` and apply `setMsTheme` immediately.
- Destructive actions like sign-out or cache clearing confirm via `ms-modal theme="danger"`.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Settings" />

    <scroll-view class="settings-body" direction="vertical">
      <ms-cell-group theme="card" title="Notifications & Appearance">
        <ms-cell icon="notifications" icon-theme="danger" title="Push Notifications">
          <template #note>
            <ms-switch v-model="pushEnabled" />
          </template>
        </ms-cell>
        <ms-cell icon="contrast" icon-theme="primary" title="Appearance" :note="themeLabel" arrow @click="showTheme = true" />
      </ms-cell-group>

      <ms-cell-group theme="card" title="Account">
        <ms-cell title="Sign out" clickable @click="showLogout = true" />
      </ms-cell-group>
    </scroll-view>

    <ms-action-sheet v-model:visible="showTheme" :items="themeOptions" description="Choose appearance" @select="onPickTheme" />
    <ms-modal
      v-model:visible="showLogout"
      title="Sign out?"
      content="You will need to sign in again to sync cloud data."
      theme="danger"
      confirm-text="Sign out"
      show-cancel
      @confirm="onLogout"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, setMsTheme, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('settings-page'))
const pushEnabled = ref(true)
const themeLabel = ref('System')
const showTheme = ref(false)
const showLogout = ref(false)

const themeOptions: Record<string, any>[] = [
  { label: 'System', value: 'auto' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]

function onPickTheme(index: number): void {
  const opt = themeOptions[index]
  themeLabel.value = opt['label'] as string
  setMsTheme(opt['value'] as 'auto' | 'light' | 'dark')
}

function onLogout(): void {
  uni.showToast({ title: 'Signed out', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
