---
title: Filter Drawer
demo: pages/scene/drawer-panel
---

# Filter Drawer

Multi-criteria filter template using a bottom or side popup to edit draft filter criteria with checkable tags, boolean switches, and reset/apply actions.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Segmented](../components/segmented) | `ms-segmented` | Switches sort order or time range presets |
| [Popup](../components/popup) | `ms-popup` | Presents the filter sheet from the bottom or right with overlay handling |
| [Tag](../components/tag) | `ms-tag` | Multi-select filter pills and active selection indicators |
| [Switch](../components/switch) | `ms-switch` | Boolean filter toggles such as in-stock only |
| [Button](../components/button) | `ms-button` | Sticky Reset and Apply actions at the panel footer |
| [Empty](../components/empty) | `ms-empty` | Zero-result placeholder with one-tap filter reset |

## Interaction Recipe

- Keep edits in draft refs (`draft*`) inside the popup and commit them only on Apply so dismissing the sheet never mutates live results.
- Set `:body-swipe-to-close="false"` on `ms-popup` when the filter body scrolls vertically so scroll gestures never close the sheet accidentally.
- Wire the reset handler directly to `ms-empty` so users can recover from over-filtered queries in one tap.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <view class="filter-bar">
      <ms-segmented v-model:value="sortIndex" :options="sorts" size="sm" />
      <ms-button size="sm" variant="outline" icon="filter-3-line" @click="openPanel">Filter</ms-button>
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
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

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
  resultCount.value = selected.value.length == 0 ? 12 : selected.value.length * 3
  panelOpen.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details Cross-platform and customization tips
- Switch `placement` to `"right"` on `ms-popup` for a right-hand drawer, or use the dedicated [Drawer](../components/drawer) component.
- Wiring `onBackPress(() => handleMsBackPress())` on App lets the hardware back button dismiss the filter popup before leaving the page.
:::
