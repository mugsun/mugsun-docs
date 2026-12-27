---
title: List Page
demo: pages/demo/display/list-page
---

# List Page

All-in-one paginated list combining pull-refresh, load-more, skeleton, and error retry.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-list-page
    ref="listRef"
    :data="rows"
    @load="onLoadPage"
  >
    <template #top>
      <view>
        <view>
          <text>{{ listLocale == 'en-US' ? 'Paginated List' : '分页列表容器' }}</text>
          <view>
            <text>ms-list-page</text>
          </view>
          <view>
            <ms-button size="xs" variant="outline" @click="toggleListLocale">
              {{ listLocale == 'en-US' ? '中文' : 'EN' }}
            </ms-button>
          </view>
        </view>
        <text>
          {{ listLocale == 'en-US' ? 'Pull to refresh, infinite scroll, skeleton, empty & retry states.' : '下拉刷新、触底加载、骨架空态与错误重试一站集成。' }}
        </text>
      </view>
      <view>
        <view>
          <view>
            <ms-button size="sm" theme="primary" @click="onReload">
              {{ listLocale == 'en-US' ? 'Refresh' : '刷新' }}
            </ms-button>
          </view>
          <view>
            <ms-button size="sm" variant="outline" @click="onSimulateEmpty">
              {{ listLocale == 'en-US' ? 'Empty' : '空态' }}
            </ms-button>
          </view>
          <view>
            <ms-button size="sm" variant="outline" @click="onSimulateError">
              {{ listLocale == 'en-US' ? 'Error' : '失败' }}
            </ms-button>
          </view>
          <view>
            <ms-button size="sm" variant="outline" @click="onScrollTop">
              {{ listLocale == 'en-US' ? 'Top' : '回顶' }}
            </ms-button>
          </view>
        </view>
      </view>
    </template>

    <template #empty>
      <ms-empty
        status="empty"
        :title="listLocale == 'en-US' ? 'No matching records' : '没有匹配记录'"
        :description="listLocale == 'en-US' ? 'Tap below to restore sample rows' : '点击下方按钮可恢复示例数据'"
      >
        <template #action>
          <ms-button size="sm" theme="primary" @click="onReload">
            {{ listLocale == 'en-US' ? 'Restore' : '恢复数据' }}
          </ms-button>
        </template>
      </ms-empty>
    </template>

    <template #item="{ item }">
      <view>
        <view>
          <text>{{ item.title }}</text>
          <text>{{ item.meta }}</text>
        </view>
      </view>
    </template>
  </ms-list-page>
</template>

<script setup lang="ts">
type DemoRow = {
  id: string
  title: string
  meta: string
}

type ListPageLoadHelpers = {
  seq: number
  done: (hasMore: boolean) => void
  fail: () => void
}

const listRef = ref<any>(null)
const listLocale = ref<'zh-CN' | 'en-US'>('zh-CN')
const rows = ref<DemoRow[]>([] as DemoRow[])

function onLoadPage(page: number, pageSize: number, helpers: ListPageLoadHelpers): void {
  console.log('onLoadPage', page, pageSize)
  helpers.done(false)
}

function toggleListLocale(): void {
  listLocale.value = listLocale.value == 'en-US' ? 'zh-CN' : 'en-US'
}

function onReload(): void {
  listRef.value?.reload?.(true)
}

function onSimulateEmpty(): void {
  rows.value = []
}

function onSimulateError(): void {
  listRef.value?.fail?.()
}

function onScrollTop(): void {
  listRef.value?.scrollToTop?.()
}
</script>
```
<!-- demo-snippets:end -->

## Usage notes

- Prefer `:data` with the `#item` slot so App automatically recycles `<list-item>` rows while Web and Mini Program render `<view>` without conditional compilation.
- Finish requests via `helpers.done(hasMore)` or `helpers.fail()` from the `load` callback to discard stale responses automatically.
- When rendering rows through the default slot instead of `#item`, pass `itemCount` so empty and initial skeleton states resolve accurately.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| pageSize | `number` | `20` | Items per page passed as the second argument of `load` |
| autoLoad | `boolean` | `true` | Triggers page `1` loading automatically on mount |
| refresherEnabled | `boolean` | `true` | Enables pull-to-refresh |
| refresherColor | `string` | `''` | Android pull-refresh spinner color (follows active brand primary when empty) |
| itemCount | `number` | `-1` | Explicit item count for default-slot mode (`< 0` derives count from `data.length`) |
| data | `any[]` | `[]` | Data array used with `#item` to wrap `<list-item>` on App or `<view>` elsewhere |
| keyField | `string` | `'id'` | Primary key field name for `#item` rows |
| typeKey | `string` | `''` | Recycling type field name mapped to `<list-item :type>` on App |
| emptyTitle | `string` | `'(localized)'` | Empty-state heading (auto-localized unless overridden) |
| emptyDescription | `string` | `''` | Empty-state supporting copy |
| errorTitle | `string` | `'(localized)'` | Initial-load error heading (auto-localized unless overridden) |
| moreText | `string` | `'(localized)'` | Footer tap-to-load-more prompt |
| loadingText | `string` | `'(localized)'` | Footer loading indicator text |
| finishedText | `string` | `'(localized)'` | Footer end-of-list text |
| errorMoreText | `string` | `'(localized)'` | Footer load-more failure retry prompt |
| lowerThreshold | `number` | `60` | Distance from bottom in px that triggers loading the next page |
| showScrollbar | `boolean` | `false` | Displays the vertical scrollbar |
| scrollWithAnimation | `boolean` | `true` | Animates `scrollToTop()` smoothly (respects reduced-motion settings) |
| bounces | `boolean \| undefined` | `undefined` | Enables overscroll bounce on App (defaults to `refresherEnabled`) |
| safeAreaInsetBottom | `boolean` | `true` | Reserves bottom safe-area inset beneath `#bottom` |
| haptic | `boolean` | `true` | Triggers light haptic feedback on pull-refresh, load-more/retry tap, and scroll-to-top |
| scrollAnchoring | `boolean` | `false` | Enables scroll anchoring on App when prepending items at the top |
| scrollbarDraggable | `boolean` | `false` | Allows dragging the scrollbar thumb on Android |
| customClass | `string` | `''` | Extra CSS class applied to the root element |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| load | `(page: number, pageSize: number, helpers: { seq: number; done: (hasMore: boolean) => void; fail: () => void })` | Emitted on initial load, refresh, infinite scroll, or retry; call `helpers.done` or `helpers.fail` to settle safely |
| scroll | `(event: UniScrollEvent)` | Emitted while scrolling (lazily attached on App only when `@scroll` is bound) |
| scrollend | `(event: UniScrollEvent)` | Emitted when scrolling settles |

## Slots

| Slot | Description |
| --- | --- |
| default | Custom list body used when `#item` is omitted (pair with `itemCount`) |
| item | Cross-platform row slot wrapped in `<list-item>` on App and `<view>` elsewhere; scoped props `{ item: any, index: number }` |
| top | Fixed header region pinned above the scroll container (search bar, filters) |
| bottom | Fixed footer region pinned below the scroll container and above the safe area |
| loading | Custom initial-load skeleton content |
| empty | Custom empty-state content with scoped prop `{ reload: (force?: boolean) => void }` |
| error | Custom initial-load error content with scoped prop `{ reload: (force?: boolean) => void }` |

## Methods

| Method | Description |
| --- | --- |
| `reload(force?: boolean): void` | Reloads from page `1`; `force` defaults to `true` to preempt in-flight requests |
| `complete(hasMore: boolean, seq?: number): void` | Marks the active request succeeded and stops refreshing; switches to `finished` when `hasMore` is `false` |
| `fail(seq?: number): void` | Marks the active request failed and shows the error retry UI (pass optional `seq` to guard races) |
| `scrollToTop(): void` | Scrolls the list container back to the top |
| `getStatus(): 'idle' \| 'loading' \| 'finished' \| 'error'` | Returns the current pagination status |
