---
title: Message Feed
demo: pages/scene/feed-list
---

# Message Feed

Full inbox feed template combining live search, segmented filters, pull-to-refresh, swipe actions, and empty states.

## Components Used

- Header: [Navbar](../components/navbar) · [Search](../components/search) · [Segmented](../components/segmented)
- List: [Pull Refresh](../components/pull-refresh) · [Swipe Cell](../components/swipe-cell) · [Badge](../components/badge)
- Feedback: [Action Sheet](../components/action-sheet) · [Snackbar](../components/snackbar) · [Skeleton](../components/skeleton) · [Empty](../components/empty) · [Loading](../components/loading)

## Key Highlights

- Pairs `ms-navbar`, `ms-search`, and `ms-segmented` for instant keyword and unread filtering.
- Wraps rows in `ms-swipe-cell` for quick swipe actions, backed by an undo `ms-snackbar`.
- Renders `ms-skeleton` during initial fetch and switches cleanly to `ms-empty` when filtered results are empty.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Messages" />
    <ms-search v-model="keyword" placeholder="Search messages" />
    <ms-segmented v-model="filter" :options="filters" />

    <ms-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="filtered.length == 0" description="No matching messages" />
      <view v-else>
        <ms-swipe-cell v-for="item in filtered" :key="item['id']">
          <ms-cell :title="item['title']" :description="item['desc']">
            <template #note>
              <ms-badge v-if="(item['unread'] as number) > 0" :count="item['unread']" />
            </template>
          </ms-cell>
          <template #actions>
            <ms-button theme="danger" @click="onRemove(item['id'] as string)">Delete</ms-button>
          </template>
        </ms-swipe-cell>
      </view>
    </ms-pull-refresh>

    <ms-snackbar v-model:visible="showUndo" content="Message deleted" action-text="Undo" @action="onUndo" />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('feed-page'))
const keyword = ref('')
const filter = ref('all')
const filters: Record<string, any>[] = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'unread' },
]
const loading = ref(false)
const refreshing = ref(false)
const showUndo = ref(false)
const list = ref<Record<string, any>[]>([
  { id: '1', title: 'System Notice', desc: 'Deployment completed', unread: 2 },
  { id: '2', title: 'Approval Reminder', desc: 'One request awaits review', unread: 0 },
])

const filtered = computed((): Record<string, any>[] => {
  return list.value.filter((item) => {
    if (filter.value == 'unread' && (item['unread'] as number) == 0) return false
    return keyword.value.length == 0 || (item['title'] as string).includes(keyword.value)
  })
})

function onRefresh(): void {
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onRemove(id: string): void {
  list.value = list.value.filter((it) => it['id'] != id)
  showUndo.value = true
}

function onUndo(): void {
  showUndo.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
