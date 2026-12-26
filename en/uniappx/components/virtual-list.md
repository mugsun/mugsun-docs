---
title: Virtual List
demo: pages/demo/display/virtual-list
---

# Virtual List

Fixed-height virtualized list that mounts only visible and overscan rows—supporting container-height auto-fit, a persistent `#sticky` filter bar, pull-to-refresh, and 100k+ row virtual height compression.

Reach for `ms-virtual-list` for fast single-column lists from hundreds to tens of thousands of items; for multi-column comparisons and frozen columns, use [Table](./table).

## Basic usage

The live phone preview demonstrates three patterns: a 200-row list, a 5,000-row index jump, and a full-height ticket feed with `#top` and `#sticky` headers:

<!-- demo-snippets:start -->
```vue
<template>
  <!-- 基础虚拟列表（200 条） -->
  <ms-virtual-list
    :items="baseItems"
    :item-height="60"
    :visible-count="4"
    :show-scrollbar="showScrollbar"
    @item-click="onItemClick"
    @range-change="onRangeChange"
  />
  <!-- 长列表跳转与缓冲（{{ bigItems.length }} 条） -->
  <ms-virtual-list
    ref="bigList"
    :items="bigItems"
    :item-height="60"
    :visible-count="4"
    :buffer="4"
    @item-click="onItemClick"
    @range-change="onBigRangeChange"
    @scroll="onBigScroll"
  />
  <!-- 自适应容器高与吸顶头部 -->
  <ms-virtual-list
    ref="stickyList"
    :items="stickyItems"
    :item-height="56"
    :fit-container="true"
    @item-click="onItemClick"
  >
    <template #top>
      <view>
        <text>本月工单汇总（共 {{ stickyItems.length }} 条）</text>
        <text>向上滑动后下方筛选条自动吸顶</text>
      </view>
    </template>
    <template #sticky="{ pinned }">
      <view :class="pinned ? 'demo-vl-sticky demo-vl-sticky--pinned' : 'demo-vl-sticky'">
        <text>{{ pinned ? '已吸顶 · 筛选条件' : '流内 · 筛选条件' }}</text>
        <ms-tag size="sm" variant="light" :theme="pinned ? 'primary' : 'default'">
          {{ pinned ? '固定中' : '跟随滚动' }}
        </ms-tag>
      </view>
    </template>
  </ms-virtual-list>
</template>

<script setup lang="ts">
const baseItems = ref<Record<string, any>[]>(buildItems(200, '订单', 1))

const bigItems = ref<Record<string, any>[]>(buildItems(5000, '库存', 1))

const showScrollbar = ref<boolean>(false)

const stickyItems = ref<Record<string, any>[]>(buildItems(120, '工单', 1))

function onItemClick(key: string, index: number) : void {
  console.log('onItemClick')
}

function onRangeChange(start: number, end: number) : void {
  console.log('onRangeChange')
}

function onBigRangeChange(start: number, end: number) : void {
  console.log('onBigRangeChange')
}

function onBigScroll(payload: Record<string, any>) : void {
  console.log('onBigScroll')
}
</script>
```
<!-- demo-snippets:end -->

## Pull-to-refresh and custom row slot

Combine `fit-container`, `refresher-enabled`, `show-load-more`, and the scoped default slot for paginated custom rows:

```vue
<template>
  <ms-virtual-list
    ref="listRef"
    :items="rows"
    :item-height="64"
    fit-container
    refresher-enabled
    :refresher-triggered="refreshing"
    show-load-more
    :loading="loading"
    :finished="finished"
    @refresherrefresh="onRefresh"
    @scrolltolower="onLoadMore"
  >
    <template #default="{ data, startIndex }">
      <view v-for="(item, idx) in data" :key="item['id']" class="custom-row">
        <text>#{{ startIndex + idx + 1 }} {{ item['title'] }}</text>
      </view>
    </template>
  </ms-virtual-list>
</template>

<script setup lang="ts">
const listRef = ref<MsVirtualListComponentPublicInstance | null>(null)
const rows = ref<Record<string, any>[]>([])
const refreshing = ref(false)
const loading = ref(false)
const finished = ref(false)

function onRefresh(): void {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
  }, 500)
}

function onLoadMore(): void {
  if (loading.value || finished.value) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 500)
}
</script>
```

::: details Cross-platform tips and gotchas
- `#sticky` renders as a single persistent floating node that translates via GPU transform—crossing the sticky threshold never unmounts inputs or tabs, and `#top`/`#sticky` stay mounted even when results are empty.
- Lists taller than `1,500,000px` (100k+ rows) automatically activate virtual height compression to bypass browser and native element height limits.
- On App targets, at least 24 runway rows pre-mount (expanding to 36 during fast flings). On HarmonyOS, a progressive append window avoids ArkUI `scroll-view` blanking when top spacers resize dynamically.
- When `fit-container` is enabled, give the parent a definite height (`flex: 1; min-height: 0`); call `refreshSize()` if `#top` height changes dynamically.
- Custom rows in the default slot must strictly match `item-height` and attach their own click handlers.
:::

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| items | `Record<string, any>[]` | `[]` | Full row dataset |
| itemHeight | `number` | `56` | Fixed height per row (px) |
| visibleCount | `number` | `5` | Visible rows when `fitContainer` is `false` (height = `visibleCount * itemHeight`) |
| buffer | `number` | `8` | Base overscan rows outside viewport (minimum 24 on App) |
| virtual | `boolean` | `true` | Enables viewport windowing; `false` renders all rows |
| titleKey | `string` | `'title'` | Field name for default row title |
| descKey | `string` | `'desc'` | Field name for default row description |
| keyField | `string` | `'id'` | Unique row identifier field |
| emptyText | `string` | `'暂无数据'` | Default empty text (auto-localized) |
| loading | `boolean` | `false` | Loading state; suppresses duplicate `scrolltolower` |
| finished | `boolean` | `false` | Marks end of data; stops emitting `scrolltolower` |
| loadingText | `string` | `'加载中…'` | Footer loading label (auto-localized) |
| finishedText | `string` | `'没有更多了'` | Footer finished label (auto-localized) |
| lowerThreshold | `number` | `50` | Distance from bottom (px) to trigger `scrolltolower` |
| showLoadMore | `boolean` | `false` | Renders the bottom loading/finished status bar |
| fitContainer | `boolean` | `false` | Measures parent container height instead of `visibleCount * itemHeight` |
| showScrollbar | `boolean` | `false` | Passes `show-scrollbar` to native `scroll-view` |
| refresherEnabled | `boolean` | `false` | Enables native pull-to-refresh |
| refresherTriggered | `boolean` | `false` | Controlled pull-to-refresh active flag |
| refresherColor | `string` | `''` | Android refresher spinner color (defaults to active brand primary) |
| haptic | `boolean` | `true` | Light haptic tap feedback on default rows |
| customClass | `string` | `''` | Extra root CSS class |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| item-click | `(key: string, index: number)` | Fires on default row tap (disabled when using custom default slot) |
| range-change | `(start: number, end: number)` | Fires when rendered start/end indexes change |
| scroll | `(payload: { scrollTop: number, direction: 'up' \| 'down' })` | Throttled scroll progress event |
| scrolltolower | — | Fires near bottom with a 320ms debounce lock |
| refresherrefresh | — | Fires when pull-to-refresh triggers |

## Slots

| Slot | Scope | Description |
| --- | --- | --- |
| default | `{ data, startIndex, endIndex }` | Custom row rendering for the active slice |
| top | — | Scrollable header above list rows (preserved in empty state) |
| sticky | `{ pinned: boolean }` | Persistent sticky filter bar below `#top` (preserved in empty state) |
| bottom | — | Trailing content appended after the list |
| empty | — | Custom empty placeholder |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `scrollToIndex(index: number)` | Scrolls to the row at `index` |
| `resetScroll()` | Scrolls immediately back to the top |
| `getRange(): { start: number, end: number }` | Returns the active rendered `[start, end]` index range |
| `refreshSize()` | Remeasures viewport, `#top`, `#sticky`, and `#bottom` heights |
