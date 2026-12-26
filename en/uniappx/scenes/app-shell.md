---
title: App Shell
demo: pages/scene/app-shell
---

# App Shell

Multi-tab application shell combining a bottom tabbar, notice ticker, animated KPI cards, and grouped shortcuts.

## Components Used

- [Tabbar](../components/tabbar) · [Notice Bar](../components/notice-bar) · [Rolling Number](../components/rolling-number)
- [Cell](../components/cell) · [Badge](../components/badge) · [Tag](../components/tag)
- [Config Provider](../components/config-provider) · [Icon](../components/icon) · [Animation](../components/animation)

## Key Highlights

- Top announcement ticker paired with `ms-rolling-number` KPI cards for dashboard metrics.
- Fixed bottom `ms-tabbar` with unread badges and safe-area padding across mobile platforms.
- Supports scoped or global theme and brand switching via `ms-config-provider`.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <scroll-view class="shell-body" direction="vertical">
      <ms-notice-bar text="Release v2.0 is now live." />

      <ms-sheet radius="lg" padding="md">
        <ms-rolling-number :value="12840" />
        <ms-tag theme="primary" variant="light">Visits today</ms-tag>
      </ms-sheet>

      <ms-cell-group theme="card">
        <ms-cell icon="notifications" title="Pending Approvals" arrow>
          <template #note>
            <ms-badge :count="5" />
          </template>
        </ms-cell>
        <ms-cell icon="settings" title="Settings" arrow />
      </ms-cell-group>
    </scroll-view>

    <ms-tabbar v-model="activeTab" :items="tabs" />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('shell-page'))
const activeTab = ref('home')
const tabs: Record<string, any>[] = [
  { value: 'home', label: 'Workspace', icon: 'home' },
  { value: 'msg', label: 'Inbox', icon: 'chatbubble', badge: 5 },
  { value: 'me', label: 'Profile', icon: 'person' },
]

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
