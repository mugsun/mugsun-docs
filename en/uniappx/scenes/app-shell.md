---
title: App Shell
demo: pages/scene/app-shell
---

# App Shell

Multi-tab workspace shell combining a scroll-aware navbar, announcement ticker, animated KPI card, quick task confirmation, and scoped theming.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Navbar](../components/navbar) | `ms-navbar` | Transitions from transparent to solid surface with border on scroll |
| [Notice Bar](../components/notice-bar) | `ms-notice-bar` | Scrolls system announcements and maintenance alerts horizontally |
| [Rolling Number](../components/rolling-number) | `ms-rolling-number` | Animates KPI totals when metrics refresh |
| [Cell](../components/cell) | `ms-cell` | Actionable workspace and task rows with icons and chevrons |
| [Badge](../components/badge) | `ms-badge` | Shows unread or pending approval counters |
| [Tag](../components/tag) | `ms-tag` | Labels card metrics, roles, and item statuses |
| [Config Provider](../components/config-provider) | `ms-config-provider` | Applies a scoped brand accent to highlighted cards |
| [Modal](../components/modal) | `ms-modal` | Confirms quick approval completion |
| [Tabbar](../components/tabbar) | `ms-tabbar` | Bottom tab switching with badges and safe-area padding |

## Interaction Recipe

- Bind scroll offset to toggle `transparent` and `border` on the navbar for a clean top header transition.
- Drive KPI numbers with `ms-rolling-number` so period switches animate smoothly instead of jumping.
- Use `ms-tabbar` for top-level navigation and wrap feature blocks in `ms-config-provider` for scoped brand colors.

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
            <ms-badge :count="5" />
          </template>
        </ms-cell>
        <ms-cell icon="settings-3-line" title="Settings" arrow />
      </ms-cell-group>
    </scroll-view>

    <ms-tabbar v-model:value="activeTab" :items="tabs" :fixed="false" />

    <ms-modal
      v-model:visible="todoOpen"
      title="Complete approval"
      content="Mark the selected approval request as completed?"
      confirm-text="Mark done"
      show-cancel
      @confirm="onDoneTodo"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('shell-page'))
const scrolled = ref(false)
const visits = ref(12840)
const activeTab = ref(0)
const todoOpen = ref(false)

const tabs: Record<string, any>[] = [
  { label: 'Workspace', icon: 'home-3-line', activeIcon: 'home-3-fill' },
  { label: 'Inbox', icon: 'message-3-line', activeIcon: 'message-3-fill', badge: 5 },
  { label: 'Profile', icon: 'user-3-line', activeIcon: 'user-3-fill' },
]

function onBodyScroll(e: UniScrollEvent): void {
  scrolled.value = e.detail.scrollTop > 12
}

function onDoneTodo(): void {
  uni.showToast({ title: 'Marked completed', icon: 'none' })
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details Cross-platform and customization tips
- For single-page shells with a flex layout, set `height: 100%; flex-direction: column` on the page, `flex: 1; min-height: 0` on `scroll-view`, and `:fixed="false"` on `ms-tabbar` so bottom items are never covered.
- Set `"navigationStyle": "custom"` in `pages.json` when using `ms-navbar`, and call `syncMsNavBar()` inside `onPageShow`.
:::
