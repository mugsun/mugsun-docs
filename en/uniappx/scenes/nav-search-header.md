---
title: Search Page
demo: pages/scene/nav-search-header
---

# Search Page

Sticky search header template pairing keyword submission, local history pills, trending tags, sort tabs, and a clear-history dialog.

Ideal for global search, knowledge-base lookups, and catalog queries—try typing keywords, tapping history pills, and clearing history in the preview phone.

## Component Composition

| Component | Tag | Role in this scene |
| --- | --- | --- |
| [Navbar](../components/navbar) | `ms-navbar` | Top back navigation and page title |
| [Search](../components/search) | `ms-search` | Keyword entry with keyboard confirm and trailing action button |
| [Tag](../components/tag) | `ms-tag` | Clickable history and hot-search pills |
| [Segmented](../components/segmented) | `ms-segmented` | Result sorting tabs (Relevance, Latest, Popular) |
| [Skeleton](../components/skeleton) | `ms-skeleton` | Brief loading placeholder after submitting a query |
| [Empty](../components/empty) | `ms-empty` | Zero-match fallback prompting a new keyword |
| [Modal](../components/modal) | `ms-modal` | Danger confirmation before clearing stored history |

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
      @clear="onClearKeyword"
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
      <ms-segmented v-model:value="sortIndex" :options="sorts" block size="sm" @change="onSubmit" />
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

const HISTORY_KEY = 'ms_search_history'
const pageClass = computed((): string => msThemeClass('search-page'))
const keyword = ref('')
const searched = ref(false)
const loading = ref(false)
const clearOpen = ref(false)
const sortIndex = ref(0)
const sorts = ['Relevance', 'Latest', 'Popular']
const history = ref<string[]>(['uni-app x', 'Dark theme', 'Form validation'])
const results = ref<Record<string, any>[]>([])
let searchSeq = 0

function saveHistory(list: string[]): void {
  history.value = list
  uni.setStorageSync(HISTORY_KEY, list)
}

function onSubmit(): void {
  const q = keyword.value.trim()
  if (q.length == 0) return
  saveHistory([q].concat(history.value.filter((item) => item != q)).slice(0, 10))
  const seq = ++searchSeq
  searched.value = true
  loading.value = true
  // Replace with your live search API; discard stale responses via searchSeq
  setTimeout(() => {
    if (seq != searchSeq) return
    loading.value = false
  }, 350)
}

function pickWord(word: string): void {
  keyword.value = word
  onSubmit()
}

function onClearKeyword(): void {
  searchSeq++
  searched.value = false
  loading.value = false
}

function clearHistory(): void {
  saveHistory([])
}

onPageShow(() => {
  syncMsNavBar()
})
</script>
```

## Wiring Real APIs and State

- Bind both `@confirm` and `@action` on `ms-search` to the same submit handler so the keyboard search key and action button act identically.
- Tag each fetch with a monotonic `searchSeq` so rapid re-queries or sort switches ignore out-of-order responses.
- Deduplicate, prepend, and cap persisted history at 10 items; clearing the query resets cleanly back to history and hot keywords.
- For live autocomplete suggestions, debounce `@update:modelValue` by 250ms and reuse `searchSeq`.

::: details Cross-platform tips and gotchas
- In multi-account apps, namespace `HISTORY_KEY` by user ID (`ms_search_history_${userId}`) and clear it on sign-out to prevent cross-account leakage.
- Set `"navigationStyle": "custom"` in `pages.json` when using `ms-navbar`.
- Call `uni.hideKeyboard()` when the result list begins scrolling so mobile viewports show more results immediately.
:::
