---
title: Search Page
demo: pages/scene/nav-search-header
---

# Search Page

Sticky search header template featuring search history tags, trending keywords, scope filtering, and clear confirmation.

## Components Used

- [Navbar](../components/navbar) · [Search](../components/search) · [Segmented](../components/segmented)
- [Tag](../components/tag) · [Skeleton](../components/skeleton) · [Empty](../components/empty) · [Modal](../components/modal) · [Icon](../components/icon)

## Key Highlights

- `ms-search` pairs with a trailing cancel action and records submitted queries into history tags.
- History and trending terms render with `ms-tag`; clearing history prompts a destructive `ms-modal`.
- Result view switches scopes via `ms-segmented` and handles skeleton loading and empty matches.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Search" />
    <ms-search
      v-model="keyword"
      action="Cancel"
      placeholder="Search keywords"
      @confirm="onSearch"
      @action="onCancel"
    />

    <view v-if="!searched">
      <ms-tag v-for="word in history" :key="word" variant="light" @click="pickWord(word)">
        {{ word }}
      </ms-tag>
    </view>
    <view v-else>
      <ms-segmented v-model="scope" :options="scopes" />
      <ms-skeleton v-if="loading" :rows="3" />
      <ms-empty v-else-if="results.length == 0" icon="search" description="No matching results" />
    </view>

    <ms-modal
      v-model:visible="showClear"
      title="Clear search history?"
      content="This action cannot be undone."
      theme="danger"
      show-cancel
      @confirm="clearHistory"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui/common/theme'

const pageClass = computed((): string => msThemeClass('search-page'))
const keyword = ref('')
const searched = ref(false)
const loading = ref(false)
const showClear = ref(false)
const scope = ref('all')
const scopes: Record<string, any>[] = [
  { label: 'All', value: 'all' },
  { label: 'Articles', value: 'post' },
]
const history = ref(['uni-app x', 'Dark mode', 'Form validation'] as string[])
const results = ref([] as Record<string, any>[])

function onSearch(val: string): void {
  if (val.trim().length == 0) return
  searched.value = true
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 400)
}

function pickWord(word: string): void {
  keyword.value = word
  onSearch(word)
}

function onCancel(): void {
  keyword.value = ''
  searched.value = false
}

function clearHistory(): void {
  history.value = [] as string[]
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```
