---
title: Search Page
demo: pages/scene/nav-search-header
---

# Search Page

Sticky search header template covering search history pills, trending keywords, result sort tabs, skeleton placeholders, and a clear-history dialog.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Navbar](../components/navbar) | `ms-navbar` | Top back navigation and page title |
| [Search](../components/search) | `ms-search` | Keyword input with keyboard confirm and trailing action button |
| [Tag](../components/tag) | `ms-tag` | Clickable history and hot-search pills |
| [Segmented](../components/segmented) | `ms-segmented` | Result sorting switch (Relevance, Latest, Popular) |
| [Skeleton](../components/skeleton) | `ms-skeleton` | Brief loading placeholder after submitting a query |
| [Empty](../components/empty) | `ms-empty` | Zero-match fallback prompting another query |
| [Modal](../components/modal) | `ms-modal` | Danger confirmation before clearing search history |

## Interaction Recipe

- Bind both `@confirm` and `@action` on `ms-search` to the same handler so keyboard submission and the action button behave identically.
- Deduplicate and prepend each query to `history` (capped at 10 items) and re-run search immediately when a pill is tapped.
- Reset `searched` to `false` on `@clear` so clearing the input returns cleanly to history and trending keywords.

## Page Skeleton

```vue
<template>
  <view :class="pageClass">
    <ms-navbar title="Search" left-arrow :fixed="false" />
    <ms-search
      v-model="keyword"
      action="Search"
      placeholder="Search notes or authors"
      @confirm="onSubmit"
      @action="onSubmit"
      @clear="searched = false"
    />

    <view v-if="!searched" class="search-discover">
      <view class="search-head">
        <text>Recent searches</text>
        <ms-button v-if="history.length > 0" size="xs" variant="text" @click="clearOpen = true">
          Clear
        </ms-button>
      </view>
      <view class="search-tags">
        <ms-tag v-for="word in history" :key="word" variant="light" @click="pickWord(word)">
          {{ word }}
        </ms-tag>
      </view>
    </view>

    <view v-else class="search-result">
      <ms-segmented v-model:value="sortIndex" :options="sorts" block size="sm" />
      <ms-skeleton v-if="loading" :rows="3" />
      <ms-empty v-else-if="results.length == 0" icon="search-line" description="No matching results" />
    </view>

    <ms-modal
      v-model:visible="clearOpen"
      title="Clear search history?"
      content="This action cannot be undone."
      theme="danger"
      confirm-text="Clear"
      show-cancel
      @confirm="clearHistory"
    />
  </view>
</template>

<script setup lang="ts">
import { msThemeClass, syncMsNavBar } from '@/uni_modules/ms-ui'

const pageClass = computed((): string => msThemeClass('search-page'))
const keyword = ref('')
const searched = ref(false)
const loading = ref(false)
const clearOpen = ref(false)
const sortIndex = ref(0)
const sorts = ['Relevance', 'Latest', 'Popular']
const history = ref<string[]>(['uni-app x', 'Dark theme', 'Form validation'])
const results = ref<Record<string, any>[]>([])

function onSubmit(): void {
  const q = keyword.value.trim()
  if (q.length == 0) return
  history.value = [q].concat(history.value.filter((item) => item != q)).slice(0, 10)
  searched.value = true
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 350)
}

function pickWord(word: string): void {
  keyword.value = word
  onSubmit()
}

function clearHistory(): void {
  history.value = []
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

::: details Cross-platform and customization tips
- Persist history via `uni.setStorageSync` and namespace the storage key by user ID in multi-account apps to prevent cross-account leakage.
- Debounce live autocomplete queries by 200–300ms with a monotonic request counter so stale responses never overwrite newer results.
:::
