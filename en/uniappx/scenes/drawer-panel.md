---
title: Filter Drawer
demo: pages/scene/drawer-panel
---

# Filter Drawer

Multi-criteria filtering template using side or bottom popups with checkable tags, toggle switches, and reset/apply actions.

## Components Used

- [Popup](../components/popup) · [Segmented](../components/segmented) · [Tag](../components/tag)
- [Switch](../components/switch) · [Button](../components/button) · [Empty](../components/empty) · [Icon](../components/icon)

## Key Highlights

- Top toolbar pairs sort segments with a filter trigger button that opens a side or bottom `ms-popup`.
- Combines checkable `ms-tag` chips and `ms-switch` toggles inside the drawer for multi-facet selection.
- Pinned reset/apply buttons update the active count live and fall back to `ms-empty` when nothing matches.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <view class="filter-bar">
      <ms-segmented v-model="sort" :options="sorts" />
      <ms-button size="sm" variant="outline" icon="filter" @click="drawerOpen = true">Filter</ms-button>
    </view>

    <ms-empty v-if="resultCount == 0" description="No matching items" action-text="Reset filters" @action="onReset" />

    <ms-popup v-model:visible="drawerOpen" placement="right" title="Filters" close-btn>
      <view class="drawer-body">
        <ms-tag
          v-for="tag in categories"
          :key="tag"
          checkable
          :checked="selected.includes(tag)"
          @click="toggleTag(tag)"
        >
          {{ tag }}
        </ms-tag>
        <ms-cell title="In stock only">
          <template #note>
            <ms-switch v-model="inStockOnly" />
          </template>
        </ms-cell>
        <view class="drawer-actions">
          <ms-button theme="default" variant="outline" @click="onReset">Reset</ms-button>
          <ms-button @click="onApply">Apply</ms-button>
        </view>
      </view>
    </ms-popup>
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('drawer-page'))
const drawerOpen = ref(false)
const sort = ref('hot')
const sorts: Record<string, any>[] = [
  { label: 'Popular', value: 'hot' },
  { label: 'Latest', value: 'new' },
]
const categories = ['UI Kit', 'Backend', 'Mobile', 'Analytics'] as string[]
const selected = ref(['UI Kit'] as string[])
const inStockOnly = ref(false)
const resultCount = ref(12)

function toggleTag(tag: string): void {
  if (selected.value.includes(tag)) {
    selected.value = selected.value.filter((t) => t != tag)
  } else {
    selected.value = selected.value.concat([tag])
  }
}

function onReset(): void {
  selected.value = [] as string[]
  inStockOnly.value = false
  resultCount.value = 12
}

function onApply(): void {
  drawerOpen.value = false
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
