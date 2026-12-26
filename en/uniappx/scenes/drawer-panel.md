---
title: Filter Drawer
demo: pages/scene/drawer-panel
---

# Filter Drawer

Multi-criteria filter template isolating edits inside a draft-state bottom or side popup with checkable tags, boolean toggles, and one-tap result reset.

Ideal for catalog filtering, ticket queues, and order queries—test draft editing, backdrop cancel, and active-filter badges in the right-hand preview.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Segmented](../components/segmented) | `ms-segmented` | Controls sort order on the bar and time window inside the sheet |
| [Popup](../components/popup) | `ms-popup` | Slides out the filter sheet from bottom or right with back-stack handling |
| [Tag](../components/tag) | `ms-tag` | Multi-select category pills inside the filter panel |
| [Switch](../components/switch) | `ms-switch` | Boolean filter toggles such as in-stock only |
| [Button](../components/button) | `ms-button` | Footer Reset and Apply actions plus active-count trigger |
| [Empty](../components/empty) | `ms-empty` | Zero-match fallback with one-tap filter reset |

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <view class="filter-bar">
      <ms-segmented v-model:value="sortIndex" :options="sorts" size="sm" @change="fetchList" />
      <ms-button size="sm" variant="outline" icon="filter-3-line" @click="openPanel">
        {{ activeFilterCount > 0 ? 'Filter (' + activeFilterCount + ')' : 'Filter' }}
      </ms-button>
    </view>

    <ms-empty
      v-if="resultCount == 0"
      description="No matching items"
      action-text="Reset filters"
      @action="onReset"
    />

    <ms-popup
      v-model:visible="panelOpen"
      placement="bottom"
      title="Filters"
      close-btn
      :body-swipe-to-close="false"
    >
      <view class="drawer-body">
        <ms-segmented v-model:value="draftPeriod" :options="periods" block size="sm" />
        <view class="drawer-tags">
          <ms-tag
            v-for="tag in categories"
            :key="tag"
            checkable
            :checked="draftSelected.includes(tag)"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </ms-tag>
        </view>
        <ms-cell title="In stock only">
          <template #note>
            <ms-switch v-model="draftInStock" />
          </template>
        </ms-cell>
        <view class="drawer-actions">
          <ms-button theme="default" variant="outline" @click="onResetDraft">Reset</ms-button>
          <ms-button @click="onApply">Apply</ms-button>
        </view>
      </view>
    </ms-popup>
  </view>
</template>

<script setup lang="ts">
import { handleMsBackPress, msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('drawer-page'))
const panelOpen = ref(false)
const sortIndex = ref(0)
const sorts = ['Popular', 'Latest']
const periods = ['All', '7 days', '30 days']
const categories = ['UI Kit', 'Backend', 'Mobile', 'Track']

const period = ref(0)
const selected = ref<string[]>(['UI Kit'])
const inStockOnly = ref(false)
const draftPeriod = ref(0)
const draftSelected = ref<string[]>(['UI Kit'])
const draftInStock = ref(false)
const resultCount = ref(12)

const activeFilterCount = computed((): number => {
  return (period.value > 0 ? 1 : 0) + selected.value.length + (inStockOnly.value ? 1 : 0)
})

function openPanel(): void {
  draftPeriod.value = period.value
  draftSelected.value = selected.value.slice()
  draftInStock.value = inStockOnly.value
  panelOpen.value = true
}

function toggleTag(tag: string): void {
  if (draftSelected.value.includes(tag)) {
    draftSelected.value = draftSelected.value.filter((t) => t != tag)
  } else {
    draftSelected.value = draftSelected.value.concat([tag])
  }
}

function fetchList(): void {
  // Query backend with sortIndex, period, selected, inStockOnly and reset page to 1
  resultCount.value = selected.value.length == 0 ? 12 : selected.value.length * 3
}

function onResetDraft(): void {
  draftPeriod.value = 0
  draftSelected.value = []
  draftInStock.value = false
}

function onReset(): void {
  onResetDraft()
  onApply()
}

function onApply(): void {
  period.value = draftPeriod.value
  selected.value = draftSelected.value.slice()
  inStockOnly.value = draftInStock.value
  panelOpen.value = false
  fetchList()
}

onPageShow(() => {
  syncMsNavBar()
})

onBackPress((): boolean => handleMsBackPress())
</script>
```

## Wiring Real APIs and State

- Copy active filters into `draft*` refs on open so dismissing the sheet discards uncommitted edits without touching live results.
- Surface `activeFilterCount` on the trigger button so users immediately see when filters are active without reopening the drawer.
- Reset pagination to `page = 1` inside `fetchList()` whenever filters apply or sort order changes.
- Bind `onReset` straight to `ms-empty` so users recover from zero-result combinations in one tap.

::: details Cross-platform tips and gotchas
- Keep `:body-swipe-to-close="false"` on `ms-popup` whenever the filter body scrolls vertically so scroll gestures never close the sheet accidentally.
- Switch `placement` to `"right"` for a side drawer, or swap in the dedicated [Drawer](../components/drawer) component.
- Wiring `onBackPress(() => handleMsBackPress())` on App ensures the hardware back key closes the filter popup before leaving the route.
:::
