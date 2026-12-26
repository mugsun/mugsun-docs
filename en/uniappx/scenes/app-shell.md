---
title: App Shell
demo: pages/scene/app-shell
---

# App Shell

Multi-tab workspace shell combining a scroll-aware navbar, announcement ticker, animated KPI cards, task confirmation, and bottom tab navigation.

Use it as the home frame for enterprise workspaces, mobile approvals, or multi-tab utilities—tap the right-hand phone preview to test scroll transitions and dark mode live.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Navbar](../components/navbar) | `ms-navbar` | Transitions from transparent to solid with hairline border on scroll |
| [Notice Bar](../components/notice-bar) | `ms-notice-bar` | Scrolls system announcements or maintenance notices horizontally |
| [Rolling Number](../components/rolling-number) | `ms-rolling-number` | Animates daily KPI counters smoothly whenever data refreshes |
| [Cell](../components/cell) | `ms-cell` | Actionable task and shortcut rows with leading icons and chevrons |
| [Badge](../components/badge) | `ms-badge` | Displays unread inbox or pending approval counts |
| [Tag](../components/tag) | `ms-tag` | Labels KPI periods, roles, and item statuses |
| [Config Provider](../components/config-provider) | `ms-config-provider` | Applies a scoped brand accent to featured KPI cards |
| [Modal](../components/modal) | `ms-modal` | Async confirmation dialog for completing quick approvals |
| [Tabbar](../components/tabbar) | `ms-tabbar` | Bottom tab switching with reactive badges and safe-area insets |

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar
      title="Workspace"
      :fixed="false"
      :transparent="!scrolled"
      :border="scrolled"
    />

    <scroll-view class="shell-body" direction="vertical" @scroll="onBodyScroll">
      <ms-notice-bar
        scrollable
        content="Platform upgrade complete. All core modules are ready."
      />

      <ms-config-provider primary="#5050d0">
        <ms-sheet radius="lg" padding="md">
          <ms-rolling-number :value="visits" />
          <ms-tag theme="primary" variant="light">Visits today</ms-tag>
        </ms-sheet>
      </ms-config-provider>

      <ms-cell-group theme="card">
        <ms-cell icon="notification-3-line" title="Pending Approvals" arrow @click="todoOpen = true">
          <template #note>
            <ms-badge :count="pendingCount" />
          </template>
        </ms-cell>
        <ms-cell icon="settings-3-line" title="Settings" arrow @click="openSettings" />
      </ms-cell-group>
    </scroll-view>

    <ms-tabbar v-model:value="activeTab" :items="tabs" :fixed="false" />

    <ms-modal
      v-model:visible="todoOpen"
      title="Complete approval"
      content="Mark the selected approval request as completed?"
      confirm-text="Mark done"
      show-cancel
      :before-confirm="onConfirmTodo"
    />
  </view>
</template>

<script setup lang="ts">
import { handleMsBackPress, msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('shell-page'))
const scrolled = ref(false)
const visits = ref(12840)
const pendingCount = ref(5)
const activeTab = ref(0)
const todoOpen = ref(false)

const tabs = computed((): Record<string, any>[] => [
  { label: 'Workspace', icon: 'home-3-line', activeIcon: 'home-3-fill' },
  { label: 'Inbox', icon: 'message-3-line', activeIcon: 'message-3-fill', badge: pendingCount.value },
  { label: 'Profile', icon: 'user-3-line', activeIcon: 'user-3-fill' },
])

function onBodyScroll(e: UniScrollEvent): void {
  scrolled.value = e.detail.scrollTop > 12
}

async function onConfirmTodo(): Promise<boolean> {
  // Replace with your real approval API request
  await new Promise((resolve) => setTimeout(resolve, 400))
  pendingCount.value = Math.max(0, pendingCount.value - 1)
  return true
}

function openSettings(): void {
  uni.navigateTo({ url: '/pages/scene/settings' })
}

onPageShow(() => {
  syncMsNavBar()
})

onBackPress((): boolean => handleMsBackPress())
</script>
```

## Wiring Real APIs and Dark Mode

- Fetch workspace summary counts in `onPageShow`; updating `visits` and `pendingCount` automatically animates `ms-rolling-number` and updates the tabbar badge.
- Toggle `transparent` and `border` on `ms-navbar` past `12px` of scroll so the header blends into the hero section at rest and turns crisp while scrolling.
- Wire quick approval calls directly into `ms-modal`'s `before-confirm` hook so loading state and back-key locking are handled automatically.
- Bind `msThemeClass()` on the root view and call `syncMsNavBar()` in `onPageShow` so theme changes from Settings propagate without flashing.

::: details Cross-platform tips and gotchas
- For single-page shells, set `height: 100%; flex-direction: column` on the root, `flex: 1; min-height: 0` on `scroll-view`, and `:fixed="false"` on `ms-tabbar` so bottom rows are never covered.
- Set `"navigationStyle": "custom"` in `pages.json` when using `ms-navbar` to avoid double headers.
- If your WeChat Mini Program uses native `tabBar` pages in `pages.json`, keep only the scrollable body and drop the custom `<ms-tabbar>`.
- Register `onBackPress(() => handleMsBackPress())` on App targets so hardware back presses dismiss open modals before exiting the app.
:::
