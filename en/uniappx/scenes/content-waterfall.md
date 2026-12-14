---
title: Content Waterfall
demo: pages/scene/content-waterfall
---

# Content Waterfall

Two-column discovery feed template with channel tabs, pull-to-refresh, like toggles, skeleton placeholders, and pagination.

## Components Used

- [Tabs](../components/tabs) · [Pull Refresh](../components/pull-refresh) · [Skeleton](../components/skeleton)
- [Loading](../components/loading) · [Empty](../components/empty) · [Icon](../components/icon)

## Key Highlights

- `ms-tabs` switches channels with a skeleton loading phase before rendering uneven card columns.
- Like interactions swap between the `heart` and `heart-fill` Remix icon pair with immediate feedback.
- Combines `ms-pull-refresh` at the top with `ms-loading` / `ms-empty` states at the bottom.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-tabs v-model="activeTab" :items="channels" />

    <ms-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="items.length == 0" description="No posts yet" />
      <view v-else class="waterfall-cols">
        <view v-for="item in items" :key="item['id']" class="waterfall-card">
          <text class="waterfall-title">{{ item['title'] }}</text>
          <ms-icon
            :name="(item['liked'] as boolean) ? 'heart-fill' : 'heart'"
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
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('waterfall-page'))
const activeTab = ref('recommend')
const channels: Record<string, any>[] = [
  { label: 'For You', value: 'recommend' },
  { label: 'Design', value: 'design' },
  { label: 'Tech', value: 'tech' },
]
const refreshing = ref(false)
const loading = ref(false)
const loadingMore = ref(false)
const items = ref<Record<string, any>[]>([
  { id: '1', title: 'Minimalist Mobile UI Design', liked: false },
  { id: '2', title: 'Dark Mode Contrast Guidelines', liked: true },
])

function toggleLike(item: Record<string, any>): void {
  item['liked'] = !(item['liked'] as boolean)
}

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
