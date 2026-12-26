---
title: Message Feed
demo: pages/scene/feed-list
---

# Message Feed

Notification inbox and conversation list template combining live search, unread filtering, mutually exclusive swipe actions, and timed undo recovery.

Ideal for message centers, approval alerts, and support threads—try swiping a row, undoing a delete, and toggling unread filters in the right-hand preview.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Navbar](../components/navbar) | `ms-navbar` | Page header with title and optional mark-all-read button |
| [Search](../components/search) | `ms-search` | Filters threads live by title or summary |
| [Segmented](../components/segmented) | `ms-segmented` | Switches between All and Unread message views |
| [Pull Refresh](../components/pull-refresh) | `ms-pull-refresh` | Handles pull-down sync, scroll dismiss, and pagination |
| [Swipe Cell](../components/swipe-cell) | `ms-swipe-cell` | Reveals row actions on left swipe with single-row exclusivity |
| [Badge](../components/badge) | `ms-badge` | Displays per-thread unread counters |
| [Snackbar](../components/snackbar) | `ms-snackbar` | Bottom timed undo bar right after removing a row |
| [Skeleton](../components/skeleton) | `ms-skeleton` | Smooth placeholder rows on initial fetch |
| [Empty](../components/empty) | `ms-empty` | Empty state when search or unread filter finds zero items |

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Messages" :fixed="false" />
    <ms-search v-model="keyword" placeholder="Search messages" />
    <ms-segmented v-model:value="filterIndex" :options="filters" block />

    <ms-pull-refresh
      v-model="refreshing"
      fill
      @refresh="onRefresh"
      @scroll="openedId = ''"
    >
      <ms-skeleton v-if="loading" :rows="4" />
      <ms-empty v-else-if="filtered.length == 0" description="No matching messages" />
      <view v-else>
        <ms-swipe-cell
          v-for="item in filtered"
          :key="item['id']"
          :opened="openedId == item['id']"
          @open="openedId = item['id'] as string"
        >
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

    <ms-snackbar
      v-model:visible="showUndo"
      content="Message deleted"
      placement="bottom"
      action-text="Undo"
      :duration="4000"
      @action="onUndo"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('feed-page'))
const keyword = ref('')
const filterIndex = ref(0)
const filters = ['All', 'Unread']
const loading = ref(false)
const refreshing = ref(false)
const openedId = ref('')
const showUndo = ref(false)
const lastRemoved = ref<{ item: Record<string, any>; index: number } | null>(null)

const list = ref<Record<string, any>[]>([
  { id: '1', title: 'System Notice', desc: 'Release 1.0.0 is now available', unread: 2 },
  { id: '2', title: 'Approval Alert', desc: 'One expense report awaits review', unread: 0 },
])

const filtered = computed((): Record<string, any>[] => {
  return list.value.filter((item) => {
    if (filterIndex.value == 1 && (item['unread'] as number) == 0) return false
    return keyword.value.length == 0 || (item['title'] as string).includes(keyword.value)
  })
})

function onRefresh(): void {
  // Replace with your live inbox refresh API
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onRemove(id: string): void {
  const index = list.value.findIndex((it) => it['id'] == id)
  if (index < 0) return
  lastRemoved.value = { item: list.value[index], index }
  openedId.value = ''
  list.value = list.value.filter((it) => it['id'] != id)
  showUndo.value = true
}

function onUndo(): void {
  if (lastRemoved.value != null) {
    const next = list.value.slice()
    next.splice(lastRemoved.value.index, 0, lastRemoved.value.item)
    list.value = next
    lastRemoved.value = null
  }
  showUndo.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## Wiring Real APIs and State

- Bind `:opened="openedId == item['id']"` to keep swipe trays mutually exclusive, and clear `openedId` on `@scroll` so open trays collapse as the user scrolls.
- Store both the deleted item and its original index so tapping Undo splices it back in place, or commit the server delete once the snackbar dismisses.
- Listen to `@scrolltolower` on `ms-pull-refresh` with a `loadingMore` guard when paginating server-side threads.
- When returning from a message detail screen, clear `unread` on that specific row inside `onPageShow` instead of reloading the entire feed.

::: details Cross-platform tips and gotchas
- Pair long-press row actions with [Action Sheet](../components/action-sheet) for extra operations like pin, mute, or mark unread.
- For inboxes exceeding 200 items, paginate on the server or swap in [Virtual List](../components/virtual-list) to keep node memory low.
- When using `fill` on `ms-pull-refresh`, give the outer page `height: 100%; flex-direction: column` so the scroll viewport fills the remaining height cleanly.
:::
