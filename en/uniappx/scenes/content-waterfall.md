---
title: Content Waterfall
demo: pages/scene/content-waterfall
---

# Content Waterfall

Two-column discovery feed template uniting scrollable channel tabs, pull-to-refresh, optimistic like toggles, and infinite pagination.

Ideal for editorial discovery feeds, product catalogs, and community boards—test channel switching, refresh, and heart toggles right in the preview phone.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Tabs](../components/tabs) | `ms-tabs` | Horizontally scrollable channel bar that centers active tabs |
| [Pull Refresh](../components/pull-refresh) | `ms-pull-refresh` | Fills remaining height and handles both refresh and load-more |
| [Skeleton](../components/skeleton) | `ms-skeleton` | Placeholder state during initial load or channel switches |
| [Empty](../components/empty) | `ms-empty` | Fallback state when a channel returns zero posts |
| [Loading](../components/loading) | `ms-loading` | Footer loading indicator while fetching the next page |
| [Icon](../components/icon) | `ms-icon` | Instant outline/filled heart feedback on card likes |

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-tabs
      v-model:value="activeTab"
      :items="channels"
      :space-evenly="false"
      @change="onChannelChange"
    />

    <ms-pull-refresh
      v-model="refreshing"
      fill
      @refresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="items.length == 0" description="No posts yet" />
      <view v-else class="waterfall-cols">
        <view v-for="item in items" :key="item['id']" class="waterfall-card">
          <text class="waterfall-title">{{ item['title'] }}</text>
          <ms-icon
            :name="(item['liked'] as boolean) ? 'heart-3-fill' : 'heart-3-line'"
            :tone="(item['liked'] as boolean) ? 'danger' : 'secondary'"
            size="sm"
            @click="toggleLike(item)"
          />
        </view>
      </view>
      <ms-loading v-if="loadingMore" layout="horizontal" text="Loading more..." />
    </ms-pull-refresh>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('waterfall-page'))
const activeTab = ref(0)
const channels: Record<string, any>[] = [
  { label: 'For You' },
  { label: 'Design' },
  { label: 'Engineering' },
  { label: 'Mobile' },
  { label: 'Performance' },
]
const refreshing = ref(false)
const loading = ref(false)
const loadingMore = ref(false)
const finished = ref(false)
let fetchSeq = 0

const items = ref<Record<string, any>[]>([
  { id: '1', title: 'Cross-platform mobile UI patterns', liked: false },
  { id: '2', title: 'Dark theme surfaces and contrast', liked: true },
])

function toggleLike(item: Record<string, any>): void {
  const prev = item['liked'] as boolean
  item['liked'] = !prev
  // Send like request; roll back item['liked'] = prev on failure
}

function onChannelChange(): void {
  const seq = ++fetchSeq
  loading.value = true
  finished.value = false
  setTimeout(() => {
    if (seq != fetchSeq) return
    loading.value = false
  }, 300)
}

function onRefresh(): void {
  finished.value = false
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onLoadMore(): void {
  if (loadingMore.value || finished.value) return
  loadingMore.value = true
  setTimeout(() => {
    loadingMore.value = false
  }, 500)
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## Wiring Real APIs and State

- Guard rapid channel switches with a monotonic `fetchSeq` counter so stale responses from a previous tab never overwrite the active channel.
- Toggle `heart-3-line` / `heart-3-fill` optimistically for 0ms tap feedback and revert only if the API call rejects.
- Gate `@scrolltolower` on both `loadingMore` and `finished` so pagination stops cleanly at the last page.
- Root `msThemeClass()` and `onPageShow -> syncMsNavBar()` keep card surfaces and native headers synced across theme changes.

::: details Cross-platform tips and gotchas
- For long feeds exceeding 100 variable-height cards, switch to the [Waterfall](../components/waterfall) component so App Vapor delegates to native `<waterflow>` recycling.
- Return cover aspect ratios from your backend and pre-size image boxes to prevent card jumps during image decoding.
- Always pass `:space-evenly="false"` to `ms-tabs` when showing more than four channels so active tabs auto-center cleanly.
:::
