---
title: Message Feed
demo: pages/scene/feed-list
---

# Message Feed

Inbox and notification feed template combining live keyword search, unread filtering, pull-to-refresh, mutually exclusive swipe actions, and undoable deletions.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Navbar](../components/navbar) | `ms-navbar` | Page header with title and optional mark-all-read action |
| [Search](../components/search) | `ms-search` | Filters messages live by title or summary |
| [Segmented](../components/segmented) | `ms-segmented` | Toggles between All and Unread message views |
| [Pull Refresh](../components/pull-refresh) | `ms-pull-refresh` | Handles pull-down sync and scroll events |
| [Swipe Cell](../components/swipe-cell) | `ms-swipe-cell` | Reveals row actions on left swipe with single-row exclusivity |
| [Badge](../components/badge) | `ms-badge` | Displays unread count on each thread |
| [Snackbar](../components/snackbar) | `ms-snackbar` | Bottom undo bar immediately after deleting or archiving |
| [Skeleton](../components/skeleton) | `ms-skeleton` | Placeholder rows during initial fetch |
| [Empty](../components/empty) | `ms-empty` | Empty state when search or unread filter yields no matches |

## Interaction Recipe

- Track `openedId` and bind `:opened="openedId == item['id']"` so opening one swipe cell closes any previously opened row.
- Cache the removed row snapshot before deleting so the `ms-snackbar` undo button restores it cleanly.
- Clear `openedId` on `@scroll` so open action trays collapse automatically once the user scrolls.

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
const lastRemoved = ref<Record<string, any> | null>(null)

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
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onRemove(id: string): void {
  const found = list.value.find((it) => it['id'] == id) ?? null
  lastRemoved.value = found
  openedId.value = ''
  list.value = list.value.filter((it) => it['id'] != id)
  showUndo.value = true
}

function onUndo(): void {
  if (lastRemoved.value != null) {
    list.value = [lastRemoved.value].concat(list.value)
    lastRemoved.value = null
  }
  showUndo.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details Cross-platform and customization tips
- Pair long-press row actions with [Action Sheet](../components/action-sheet) for secondary choices like pin, mute, or mark unread.
- For inboxes exceeding 200 threads, paginate on the server or swap in [Virtual List](../components/virtual-list) to keep node counts low.
:::
