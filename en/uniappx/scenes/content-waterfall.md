---
title: Content Waterfall
demo: pages/scene/content-waterfall
---

# Content Waterfall

Two-column discovery feed template suited for articles, community posts, and catalogs, featuring scrollable channel tabs, pull-to-refresh, optimistic likes, and infinite load-more.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Tabs](../components/tabs) | `ms-tabs` | Horizontally scrollable channel bar at the top |
| [Pull Refresh](../components/pull-refresh) | `ms-pull-refresh` | Wraps the main scroll area for refresh and bottom pagination |
| [Skeleton](../components/skeleton) | `ms-skeleton` | Placeholder state during initial load or channel switches |
| [Empty](../components/empty) | `ms-empty` | Fallback state when a channel has no items |
| [Loading](../components/loading) | `ms-loading` | Footer loading indicator for pagination |
| [Icon](../components/icon) | `ms-icon` | Switches between outline and filled heart states on tap |

## Interaction Recipe

- Pass `:space-evenly="false"` to `ms-tabs` when showing more than four channels so active tabs auto-center smoothly.
- Use `fill` on `ms-pull-refresh` to occupy the remaining viewport height and listen to `@scrolltolower` for pagination.
- Update the card like state optimistically with `heart-3-line` / `heart-3-fill` and roll back only if the request fails.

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
const items = ref<Record<string, any>[]>([
  { id: '1', title: 'Cross-platform mobile UI patterns', liked: false },
  { id: '2', title: 'Dark theme surfaces and contrast', liked: true },
])

function toggleLike(item: Record<string, any>): void {
  item['liked'] = !(item['liked'] as boolean)
}

function onChannelChange(): void {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onLoadMore(): void {
  if (loadingMore.value) return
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

::: details Cross-platform and customization tips
- For long feeds exceeding 100 cards, switch to the [Waterfall](../components/waterfall) component, which automatically delegates to native `<waterflow>` recycling on App Vapor targets.
- Return cover aspect ratios from your API and pre-size card image containers to eliminate layout shifts during image decoding.
:::
